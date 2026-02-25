const nodemailer = require("nodemailer");

const sendEmail = async (to, username, password) => {
  try {
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to,
      subject: "Your Lead Account Created",
      html: `
        <h2>Welcome to BestBuyElectronic</h2>
        <p>Your account has been created.</p>
        <p><b>Username:</b> ${username}</p>
        <p><b>Password:</b> ${password}</p>
        <br/>
        <p>Please login and change your password.</p>
      `
    };

    await transporter.sendMail(mailOptions);

    console.log("Email sent successfully");

  } catch (error) {
    console.error("Email send error:", error);
  }
};

module.exports = sendEmail;