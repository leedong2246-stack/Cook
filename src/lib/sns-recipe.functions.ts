import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { MAX_IMAGE_DATA_URL } from "@/lib/photo-ingredients";
import { analyzeSnsDishImage } from "@/lib/sns-recipe.server";

export const analyzeSnsRecipePhoto = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z
      .object({
        image: z
          .string()
          .max(MAX_IMAGE_DATA_URL)
          .regex(/^data:image\/(png|jpe?g|webp|gif);base64,/),
      })
      .parse(d),
  )
  .handler(async ({ data }) => analyzeSnsDishImage(data.image));