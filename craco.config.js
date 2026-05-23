/** Suppress react-datepicker source-map warnings (missing src/ in npm package). */
module.exports = {
  webpack: {
    configure: (webpackConfig) => {
      webpackConfig.ignoreWarnings = [
        ...(webpackConfig.ignoreWarnings || []),
        /Failed to parse source map/,
        { module: /node_modules[/\\]react-datepicker/ },
      ];
      return webpackConfig;
    },
  },
};
