const path = require('path');

module.exports = {
    mode: 'production',
    entry: {
        background: './src/extension/background.ts',
        options: './src/extension/options.tsx',
        content: './src/extension/content.ts',
    },
    module: {
        rules: [
            {
                test: /\.[jt]sx?$/,
                exclude: /node_modules/,
                use: {
                    loader: 'ts-loader',
                    options: {
                        transpileOnly: true,
                    },
                },
            },
        ],
    },
    resolve: {
        extensions: ['.tsx', '.ts', '.jsx', '.js'],
    },
    output: {
        filename: '[name].js',
        path: path.resolve('./build/js'),
        hashFunction: 'sha256',
    },
};
