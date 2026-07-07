import { render, route } from "rwsdk/router";
import { defineApp } from "rwsdk/worker";

import { Document } from "@/app/document";
import { setCommonHeaders } from "@/app/headers";
import { Home } from "@/app/pages/home";
import { GraphPage } from "@/app/pages/graph";
import { CardPage } from "@/app/pages/card";
import { SignInPage } from "@/app/pages/signin";
import {
  getCards,
  getCard,
  saveCard,
  searchCards,
  deleteCard,
  getGraph,
  retryCard,
  patchCard,
  weaveCards,
  signin,
  signout,
} from "@/app/api/handlers";

export type AppContext = {};

export default defineApp([
  setCommonHeaders(),
  ({ ctx }) => {
    ctx;
  },

  // ---- API routes (return Response directly, outside the Document render) ----
  route("/api/cards", { get: getCards, post: saveCard }),
  route("/api/cards/:id", { get: getCard, delete: deleteCard, patch: patchCard }),
  route("/api/cards/:id/retry", retryCard),
  route("/api/search", searchCards),
  route("/api/graph", getGraph),
  route("/api/weave", weaveCards),
  route("/api/auth/signin", signin),
  route("/api/auth/signout", signout),

  // ---- Pages (RSC, wrapped in the HTML Document) ----
  render(Document, [
    route("/", Home),
    route("/graph", GraphPage),
    route("/card/:id", CardPage),
    route("/signin", SignInPage),
  ]),
]);
