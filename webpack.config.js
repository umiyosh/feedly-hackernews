const path = require('path');

module.exports = {
    mode: 'production',
    entry: {
        background: './src/js/background.ts',
        options: './src/js/options.tsx',
        content: './src/js/content.ts',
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
