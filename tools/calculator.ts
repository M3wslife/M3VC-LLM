import { Tool } from "./index";

export class CalculatorTool implements Tool {
  name = "calculator";
  description = "Perform basic arithmetic calculations. Parameters: expression (string)";
  parameters = {
    type: "object",
    properties: {
      expression: { type: "string", description: "The math expression to evaluate, e.g., '2 + 2 * 3'" },
    },
    required: ["expression"],
  };

  async execute(args: { expression: string }): Promise<string> {
    try {
      // eslint-disable-next-line no-eval
      const result = eval(args.expression);
      return `Result: ${result}`;
    } catch (error) {
      return `Error: ${error instanceof Error ? error.message : String(error)}`;
    }
  }
}
