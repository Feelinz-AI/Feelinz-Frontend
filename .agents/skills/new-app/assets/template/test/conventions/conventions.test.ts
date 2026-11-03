import fs from "fs";
import path from "path";

function getAllFiles(dirPath: string, arrayOfFiles: string[] = []): string[] {
  if (!fs.existsSync(dirPath)) return arrayOfFiles;
  const files = fs.readdirSync(dirPath);

  files.forEach((file) => {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      getAllFiles(fullPath, arrayOfFiles);
    } else if (file.endsWith(".tsx") || file.endsWith(".ts")) {
      arrayOfFiles.push(fullPath);
    }
  });

  return arrayOfFiles;
}

function runConventionsTests() {
  console.log("Running Next.js Agent Kit Convention Tests...");
  let errors = 0;

  const baseDir = path.resolve(__dirname, "../../src");
  const componentAndAppFiles = [
    ...getAllFiles(path.join(baseDir, "components")),
    ...getAllFiles(path.join(baseDir, "app")),
  ];

  // Rule 1: No hardcoded hex in src/app or src/components
  const hexRegex = /#([0-9a-fA-F]{3,8})\b/g;
  componentAndAppFiles.forEach((file) => {
    const content = fs.readFileSync(file, "utf8");
    const matches = content.match(hexRegex);
    if (matches && !file.includes("globals.css")) {
      console.error(`[CONVENTION ERROR] Hardcoded hex color found in ${file}: ${matches.join(", ")}`);
      errors++;
    }
  });

  // Rule 2: Features must have useQuery.ts with QueryKeys factory
  const featuresDir = path.join(baseDir, "features");
  if (fs.existsSync(featuresDir)) {
    const features = fs.readdirSync(featuresDir).filter((f) =>
      fs.statSync(path.join(featuresDir, f)).isDirectory()
    );

    features.forEach((feature) => {
      const useQueryPath = path.join(featuresDir, feature, "useQuery.ts");
      if (fs.existsSync(useQueryPath)) {
        const content = fs.readFileSync(useQueryPath, "utf8");
        if (!content.includes("QueryKeys") && !content.includes("queryKeys")) {
          console.error(`[CONVENTION ERROR] Feature ${feature}/useQuery.ts missing QueryKeys factory`);
          errors++;
        }
      }
    });
  }

  if (errors > 0) {
    console.error(`\nConventions test failed with ${errors} error(s).`);
    process.exit(1);
  } else {
    console.log("All convention assertions passed successfully!\n");
  }
}

runConventionsTests();
