import { renderCurriculum } from "@/lib/cv/render";
import { CURRICULUM_FILE } from "@/lib/seo/routes";

import { FILES, languageOf, type PageParams } from "../params";

/**
 * The curriculum, one document per language. The folder is the name of the file, because
 * that is what a browser saves it as. It says how old Stefan is, so it is made anew daily.
 */
export const dynamic = "force-static";
export const dynamicParams = false;
export const revalidate = 86400;

export function generateStaticParams(): PageParams[] {
  return [...FILES];
}

export async function GET(_request: Request, { params }: { params: Promise<PageParams> }): Promise<Response> {
  const language = await languageOf(params);
  return new Response(await renderCurriculum(language), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `inline; filename="${CURRICULUM_FILE}"`,
      "content-language": language,
    },
  });
}
