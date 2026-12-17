
export default [
    {
        files: ["script.js"],

        languageOptions: {

            ecmaVersion: "latest",

            sourceType: "script",

            globals: {
                document: "readonly",
                window: "readonly",
                console: "readonly",
                setTimeout: "readonly"
            }
        },

        rules: {
            "no-unused-vars": "error",
            "no-undef": "error",
            "no-unreachable": "error",
            "no-redeclare": "error",
            "no-var": "error",
            "prefer-const": "error",
            "eqeqeq": "error",
            "no-eval": "error"
        }
    }
];
