function transformImportMetaEnv({ types: t }) {
  return {
    name: "transform-import-meta-env",
    visitor: {
      MemberExpression(path) {
        const { node } = path;
        if (
          t.isMetaProperty(node.object) &&
          node.object.meta.name === "import" &&
          node.object.property.name === "meta" &&
          t.isIdentifier(node.property, { name: "env" })
        ) {
          path.replaceWith(
            t.memberExpression(t.identifier("process"), t.identifier("env"))
          );
        }
      },
    },
  };
}

export default function babelConfig(api) {
  const isTest = api.env("test");

  return {
    presets: [
      [
        "@babel/preset-env",
        {
          targets: { node: "current" },
          modules: isTest ? "commonjs" : false,
        },
      ],
      [
        "@babel/preset-react",
        {
          runtime: "automatic",
        },
      ],
    ],
    plugins: isTest ? [transformImportMetaEnv] : [],
  };
}
