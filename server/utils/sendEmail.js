
const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

const sendEmail = async (options) => {
    try {
        if (!process.env.RESEND_API_KEY) {
            throw new Error("Resend API key is missing");
        }

        const { data, error } = await resend.emails.send({
            from: "MailGen AI <onboarding@resend.dev>",
            to: options.to,
            subject: options.subject,
            text: options.text,
            html: `<p>${options.text}</p>`
        });

        if (error) {
            throw new Error(error.message);
        }

        console.log(`Email sent successfully to ${options.to}`);
        return data;

    } catch (error) {
        console.error("EMAIL ERROR:", error.message);
        throw error;
    }
};

module.exports = sendEmail;
