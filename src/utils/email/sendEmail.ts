import type { emailOptions } from "../../globalTypes/globalTypes.js";
import { config } from "dotenv";
config({ path: "../../config/.env", quiet: true });
import nodemailer from "nodemailer";

const sendEmail = async ({ to, subject, html }: emailOptions) => {
  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: process.env.EMAIL,
      pass: process.env.PASSWORD,
    },
    debug: true,
  });

  (async () => {
    const info = await transporter.sendMail({
      from: `"Hard Store " <${process.env.EMAIL}>`,
      to,
      subject,
      html,
    });

    if (info.rejected.length) {
      console.error("Email not sent:", info.rejected);
    }
  })();
};

export default sendEmail;
