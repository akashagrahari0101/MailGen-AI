
const axios = require('axios');
const EmailHistory = require('../models/EmailHistory');

// ==========================================
// GENERATE COLD EMAIL
// ==========================================

exports.generateEmail = async (req, res) => {
    try {
        const { prompt } = req.body;

        // Validate prompt
        if (!prompt || typeof prompt !== 'string' || !prompt.trim()) {
            return res.status(400).json({
                success: false,
                message: 'Please provide a valid prompt'
            });
        }

        if (prompt.length > 2000) {
            return res.status(400).json({
                success: false,
                message: 'Prompt cannot exceed 2000 characters'
            });
        }

        // Groq API Key
        const groqApiKey = process.env.GROQ_API_KEY;

        if (!groqApiKey) {
            return res.status(500).json({
                success: false,
                message: 'Groq API key is missing'
            });
        }

        // System Prompt
        const systemPrompt = `
You are an expert AI cold email copywriter.

Generate professional, personalized and high-converting cold emails.

Return ONLY one valid JSON object in this exact format:

{
  "subject": "Email subject",
  "emailBody": "Complete email body",
  "linkedInDM": "LinkedIn message",
  "followUpEmail": "Follow-up email"
}

Rules:
- Subject must be concise and professional.
- Email body should be approximately 80-120 words.
- LinkedIn DM should be approximately 30-50 words.
- Follow-up email should be approximately 50-70 words.
- Use a professional and natural tone.
- Personalize according to the user's prompt.
- Never invent customer results or achievements.
- Use placeholders like [Your Name] when details are unknown.
- Do not use Markdown code fences.
- Do not add explanations outside JSON.
- Complete all four fields.
`;

        // Groq API Request
        const aiResponse = await axios.post(
            'https://api.groq.com/openai/v1/chat/completions',
            {
                model: 'openai/gpt-oss-20b',
                messages: [
                    {
                        role: 'system',
                        content: systemPrompt
                    },
                    {
                        role: 'user',
                        content: prompt.trim()
                    }
                ],
                temperature: 0.5,
                max_tokens: 6000
            },
            {
                headers: {
                    Authorization: `Bearer ${groqApiKey}`,
                    'Content-Type': 'application/json'
                },
                timeout: 60000
            }
        );

        // Extract AI Response
        const choice = aiResponse.data.choices?.[0];
        const generatedText = choice?.message?.content;

        if (!generatedText || !generatedText.trim()) {
            throw new Error('Empty response received from Groq AI');
        }

        // Parse JSON
        let parsedResponse;

        try {
            const cleanText = generatedText
                .replace(/```json/gi, '')
                .replace(/```/g, '')
                .trim();

            parsedResponse = JSON.parse(cleanText);

        } catch (parseError) {
            console.error('AI JSON Parsing Error:', generatedText);

            return res.status(500).json({
                success: false,
                message: 'AI returned an invalid JSON response'
            });
        }

        // Validate generated content
        const emailData = {
            subject: parsedResponse.subject || '',
            emailBody: parsedResponse.emailBody || '',
            linkedInDM: parsedResponse.linkedInDM || '',
            followUpEmail: parsedResponse.followUpEmail || ''
        };

        if (
            !emailData.subject ||
            !emailData.emailBody ||
            !emailData.linkedInDM ||
            !emailData.followUpEmail
        ) {
            return res.status(500).json({
                success: false,
                message: 'AI generated incomplete email data'
            });
        }

        // Save to MongoDB
        const historyEntry = await EmailHistory.create({
            user: req.user._id,
            prompt: prompt.trim(),
            subject: emailData.subject,
            emailBody: emailData.emailBody,
            linkedInDM: emailData.linkedInDM,
            followUpEmail: emailData.followUpEmail
        });

        return res.status(200).json({
            success: true,
            message: 'Cold email generated successfully',
            data: {
                _id: historyEntry._id,
                subject: emailData.subject,
                emailBody: emailData.emailBody,
                linkedInDM: emailData.linkedInDM,
                followUpEmail: emailData.followUpEmail
            }
        });

    } catch (error) {
        console.error(
            'AI Generation Error:',
            error.response?.data || error.message
        );

        if (error.response?.status === 429) {
            return res.status(429).json({
                success: false,
                message: 'Groq rate limit exceeded. Please try again later.'
            });
        }

        if (error.response?.status === 401) {
            return res.status(401).json({
                success: false,
                message: 'Invalid Groq API key'
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Failed to generate email',
            error: error.response?.data?.error?.message || error.message
        });
    }
};


// ==========================================
// GET USER EMAIL HISTORY
// ==========================================

exports.getHistory = async (req, res) => {
    try {
        const history = await EmailHistory.find({
            user: req.user._id
        }).sort({
            createdAt: -1
        });

        return res.status(200).json({
            success: true,
            count: history.length,
            data: history
        });

    } catch (error) {
        console.error('History Error:', error.message);

        return res.status(500).json({
            success: false,
            message: 'Failed to fetch email history'
        });
    }
};


// ==========================================
// DELETE USER EMAIL HISTORY
// ==========================================

exports.deleteHistory = async (req, res) => {
    try {
        const { id } = req.params;

        // Validate campaign ID
        if (!/^[0-9a-fA-F]{24}$/.test(id)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid campaign ID'
            });
        }

        console.log('\n========== DELETE DEBUG ==========');
        console.log('Campaign ID:', id);
        console.log('Logged-in User ID:', req.user?._id);

        // Find campaign
        const campaign = await EmailHistory.findById(id);

        console.log('Campaign Found:', Boolean(campaign));
        console.log('Campaign Owner ID:', campaign?.user);

        if (!campaign) {
            return res.status(404).json({
                success: false,
                message: 'Campaign does not exist'
            });
        }

        // Verify campaign ownership
        if (
            !req.user?._id ||
            campaign.user.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: 'This campaign belongs to another user',
                debug: {
                    campaignOwner: campaign.user.toString(),
                    loggedInUser: req.user?._id?.toString()
                }
            });
        }

        // Delete campaign
        await EmailHistory.findByIdAndDelete(id);

        console.log('Campaign Deleted Successfully:', id);
        console.log('==================================\n');

        return res.status(200).json({
            success: true,
            message: 'Campaign deleted successfully',
            data: {
                _id: id
            }
        });

    } catch (error) {
        console.error('Delete History Error:', error);

        return res.status(500).json({
            success: false,
            message: 'Failed to delete campaign'
        });
    }
};
