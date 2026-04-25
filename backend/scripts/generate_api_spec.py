import os
import sys

# Add current directory to path so 'app' is findable
sys.path.append(os.getcwd())

# 1. Import your FastAPI app object
try:
    from app.app import app
except ImportError:
    from main import app


def generate():
    # Use absolute path resolving to the project root
    current_dir = os.path.dirname(os.path.abspath(__file__))
    project_root = os.path.dirname(os.path.dirname(current_dir)) # Gets /home/yahia/projects/sofclimb
    output_path = os.path.join(project_root, "API_SPEC.md")

    # 2. Extract schema directly from the app instance (No server needed)
    data = app.openapi()

    with open(output_path, "w") as f:
        f.write(f"# {data['info']['title']} API Specification\n\n")
        f.write("> **System Note:** Generated offline via FastAPI.openapi().\n\n")

        # Logic for parsing paths
        for path, methods in data.get("paths", {}).items():
            for method, details in methods.items():
                f.write(f"## {method.upper()} `{path}`\n")
                f.write(f"**Summary:** {details.get('summary', 'N/A')}\n\n")

                if "parameters" in details:
                    f.write("| Name | In | Type | Required |\n")
                    f.write("| --- | --- | --- | --- |\n")
                    for p in details["parameters"]:
                        p_type = p.get("schema", {}).get("type", "any")
                        f.write(
                            f"| {p['name']} | {p['in']} | {p_type} | {p.get('required', False)} |\n"
                        )
                    f.write("\n")

                if "requestBody" in details:
                    content = details["requestBody"].get("content", {})
                    for mime, schema in content.items():
                        ref = schema.get("schema", {}).get("$ref", "")
                        model = ref.split("/")[-1] if ref else "Custom/Raw"
                        f.write(f"**Request Body ({mime}):** `{model}`\n\n")

                f.write("**Responses:**\n")
                for code, resp in details.get("responses", {}).items():
                    desc = resp.get("description", "")
                    f.write(f"- `{code}`: {desc}\n")
                f.write("\n---\n\n")

    print(f"Success: {output_path} updated (Offline).")


if __name__ == "__main__":
    generate()
