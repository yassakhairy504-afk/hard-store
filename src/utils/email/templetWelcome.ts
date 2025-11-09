export const templateWelcome = (userName: string, lang: "en" | "ar" = "en") => {
  const isArabic = lang === "ar";

  return `<!DOCTYPE html>
<html lang="${isArabic ? "ar" : "en"}" dir="${isArabic ? "rtl" : "ltr"}">
  <head>
    <meta charset="UTF-8" />
    <style>
      body {
        font-family: Arial, sans-serif;
        background-color: #f9f9f9;
        margin: 0;
        padding: 0;
      }
      .container {
        max-width: 500px;
        margin: 15px auto;
        background: #fff;
        border: 1px solid #ddd;
        border-radius: 6px;
        padding: 15px;
      }
      .header {
        background: #000839;
        color: #fff;
        text-align: center;
        padding: 10px;
        font-size: 18px;
        font-weight: bold;
      }
      .body {
        font-size: 14px;
        color: #333;
        margin-top: 15px;
        text-align: ${isArabic ? "right" : "left"};
      }
      .welcome-box {
        border-${isArabic ? "right" : "left"}: 3px solid #2B3419;
        background: #f3fafa;
        padding: 10px;
        margin: 15px 0;
        border-radius: 4px;
      }
      .footer {
        text-align: center;
        font-size: 12px;
        color: #555;
        margin-top: 15px;
      }
      .footer a {
        color: #2B3419;
        text-decoration: none;
      }
    </style>
  </head>
  <body>
    <div class="container">
      <div class="header">
        ${isArabic ? "مرحبًا بك في هارد ستور" : "Welcome to Hard Store"}
      </div>
      <div class="body">
        <p>${isArabic ? "أهلاً" : "Hello"}, <b>${userName}</b></p>
        <div class="welcome-box">
          ${
            isArabic
              ? "تم تسجيلك بنجاح 🎉<br/>نحن سعداء بانضمامك إلينا! استمتع بخدماتنا واستكشف جميع المميزات المتاحة لك."
              : "Your account has been created successfully 🎉<br/>We’re excited to have you on board! Start exploring all the features waiting for you."
          }
        </div>
        <p>${
          isArabic ? "مع أطيب التحيات" : "Best regards"
        },<br />Hard Store Team</p>
      </div>
      <div class="footer">
        <p>&copy; 2025 Hard Store Inc.</p>
        <p><a href="#">${isArabic ? "الدعم الفني" : "Support"}</a></p>
      </div>
    </div>
  </body>
</html>`;
};
