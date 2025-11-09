import i18next from "i18next";
import Backend from "i18next-fs-backend";
import * as i18nextMiddleware from "i18next-http-middleware";
import path from "path";

i18next
  .use(Backend)
  .use(i18nextMiddleware.LanguageDetector)
  .init({
    fallbackLng: "ar",
    supportedLngs: ["en", "ar"],
    nonExplicitSupportedLngs: true,
    // debug: true,
    backend: {
      //   loadPath: path.resolve("../../dist/src/locales/{{lng}}/translation.json"),
      loadPath: path.join(
        process.cwd(),
        "dist/src/locales/{{lng}}/translation.json"
      ),
    },
    detection: {
      order: ["querystring", "header"],
      lookupQuerystring: "lng",
    },
  });

export default i18next;
