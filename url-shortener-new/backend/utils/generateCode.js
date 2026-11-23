const crypto = require("crypto");

const generateCode = (length = 6) => {
  const characters =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

  let code = "";

  for (let i = 0; i < length; i++) {
    const randomIndex = crypto.randomInt(
      0,
      characters.length
    );

    code += characters[randomIndex];
  }

  return code;
};

module.exports = generateCode;