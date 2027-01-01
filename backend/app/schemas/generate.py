from typing import Literal

from pydantic import BaseModel, ConfigDict, Field


class GenerateRequest(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)
    object_name: str = Field(min_length=1, max_length=60, pattern=r"^\w[\w '-]*$")
    age_group: Literal["2-4", "4-6", "6-8", "8-12"] = "4-6"
    description: str = Field(default="", max_length=300)
    style: Literal["cute cartoon", "realistic outline", "kawaii", "simple preschool",
                   "educational illustration", "detailed coloring book",
                   "storybook illustration"] = "cute cartoon"
    complexity: Literal["easy", "medium", "advanced"] = "easy"
    orientation: Literal["portrait", "landscape"] = "portrait"
