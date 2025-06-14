import { ESLint } from "eslint";
const eslint = new ESLint({
  overrideConfig: {
    rules: {
      "no-restricted-globals": ["error", "process"]
    }
  },
  useEslintrc: false
});

const results = await eslint.lintFiles(["dist/nodes/Hotmart/v1/transport/request.js"]);
console.log("Errors:", results[0].errorCount);
console.log("Warnings:", results[0].warningCount);
if (results[0].errorCount === 0) {
  console.log("✅ Nenhum uso restrito de process encontrado\!");
} else {
  console.log("❌ Problemas encontrados:", results[0].messages);
}
