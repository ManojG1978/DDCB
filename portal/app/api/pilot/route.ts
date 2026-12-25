import {env} from "cloudflare:workers";
import {getChatGPTUser} from "../../chatgpt-auth";
import {handle} from "../../../pilot.mjs";

export const dynamic = "force-dynamic";
export async function POST(request: Request) {
  return handle(request, env.DB, env.DDCB_OWNER, await getChatGPTUser(), env);
}
