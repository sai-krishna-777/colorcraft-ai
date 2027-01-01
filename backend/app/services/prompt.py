AGE = {"2-4": "very large simple shapes and very thick lines", "4-6": "large shapes and thick lines",
       "6-8": "moderate detail", "8-12": "richer detail"}
LEVEL = {"easy": "one main subject, few regions, plain white background",
         "medium": "one main subject with a light, simple setting",
         "advanced": "a detailed scene with many small closed regions"}


def build_prompt(object_name: str, age_group: str, style: str, complexity: str,
                 orientation: str, description: str = "") -> str:
    extra = f" Scene idea: {description}." if description else ""
    return (
        f"Printable children's coloring book page of: {object_name}. Style: {style}. "
        f"For ages {age_group}: {AGE[age_group]}. Composition: {LEVEL[complexity]}.{extra} "
        "Clean smooth black outlines on a pure white background. Line art only: no color, "
        "gray, shading, gradients, textures, text or watermarks. Closed regions that are easy "
        f"to color. Child-safe. Centered {orientation} page with everything inside the margins."
    )
