import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { MAX_IMAGE_DATA_URL } from "@/lib/photo-ingredients";
import { extractIngredientsFromImage } from "@/lib/photo-ingredients.server";

export const ingredientsFromPhoto = createServerFn({ method: "POST" })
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
  .handler(async ({ data }) => extractIngredientsFromImage(data.image));
