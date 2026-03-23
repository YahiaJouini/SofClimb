import { type Config } from "prettier"

const config: Config = {
  trailingComma: "all",
  tabWidth: 2,
  semi: false,
  plugins: ["prettier-plugin-tailwindcss"],
}

export default config
