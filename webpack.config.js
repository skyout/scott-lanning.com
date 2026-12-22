const { CleanWebpackPlugin } = require('clean-webpack-plugin')
const CopyWebpackPlugin = require('copy-webpack-plugin')
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin')
const HtmlWebpackPlugin = require('html-webpack-plugin')
const ImageMinimizerPlugin = require('image-minimizer-webpack-plugin')
const MiniCssExtractPlugin = require('mini-css-extract-plugin')
const path = require('path')
const webpack = require('webpack')

// version of the site
const version = require('./package.json').version

const webpackConfig = ({ production } = {}) => {
  // set up webpack configuration object
  const config = {
    mode: production ? 'production' : 'development',
    entry: {
      // bundle all code in a file called bundle.index.[fullhash].js
      index: './public/js/index.js',
    },
    // The webpack output property describes to webpack how to treat bundled code.
    output: {
      path: path.resolve(__dirname, 'build'),
      filename: `js/bundle.[name].[fullhash].js?${version}`,
      publicPath: '/',
    },
    devServer: {
      // which directory is being served
      static: path.resolve(__dirname, 'public'),
      // open in browser at localhost:8080
      hot: true,
    },
    plugins: [
      // clean the build folder before building
      new CleanWebpackPlugin(),
      // copy files over to build folder
      new CopyWebpackPlugin({
        patterns: [
          {
            from: 'public/img_src',
            to: 'img',
          },
          {
            from: 'public/files',
            to: 'files',
          },
          {
            from: 'public/fonts',
            to: 'fonts',
          },
          {
            from: 'public/.htaccess',
            to: '.htaccess',
            toType: 'file',
          },
        ],
      }),
      // create index html file
      new HtmlWebpackPlugin({
        filename: 'index.html',
        minify: true,
        template: './public/index.html',
      }),
      // create 404 page
      new HtmlWebpackPlugin({
        filename: '404.html',
        minify: true,
        template: './public/404.html',
      }),
      // extract css from bundle into its own file
      new MiniCssExtractPlugin({
        filename: 'styles/styles.[fullhash].css',
      }),
    ],
    optimization: {
      // only runs in production mode
      minimizer: [
        // keep webpack's default JS minifier
        '...',
        // minify/optimize CSS
        new CssMinimizerPlugin(),
        // minify PNG images
        new ImageMinimizerPlugin({
          test: /\.png$/i,
          minimizer: {
            implementation: ImageMinimizerPlugin.sharpMinify,
            options: {
              encodeOptions: {
                png: { quality: 80, effort: 10, compressionLevel: 9 },
              },
            },
          },
        }),
      ],
    },
    module: {
      rules: [
        // load and process stylus files
        {
          test: /\.styl$/,
          use: [
            {
              loader: MiniCssExtractPlugin.loader,
              options: {
                publicPath: 'styles/',
              },
            },
            {
              loader: 'css-loader',
              options: {
                // leave root-relative urls (/img, /fonts) as they are, those files are copied over to the build folder
                url: { filter: (url) => !url.startsWith('/') },
              },
            },
            'stylus-loader',
          ],
        },
        // load and process font files
        {
          test: /\.(woff2?|eot|ttf|svg)$/,
          type: 'asset/resource',
          generator: {
            filename: 'fonts/[name][ext]',
          },
        },
      ],
    },
  }

  return config
}

module.exports = webpackConfig
