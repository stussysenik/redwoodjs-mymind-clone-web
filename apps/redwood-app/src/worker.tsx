import { render, route } from "rwsdk/router";
import { defineApp } from "rwsdk/worker";

import { Document } from "@/app/document";
import { setCommonHeaders } from "@/app/headers";
import { Home } from "@/app/pages/home";
import { GraphPage } from "@/app/pages/graph";
import {
  getCards,
  saveCard,
  searchCards,
  deleteCard,
  getGraph,
} from "@/app/api/handlers";

export type AppContext = {};

export default defineApp([
  setCommonHeaders(),
  ({ ctx }) => {
    ctx;
  },

  // ---- API routes (return Response directly, outside the Document render) ----
  route("/api/cards", getCards),
  route("/api/cards/:id", { delete: deleteCard }),
  route("/api/save", saveCard),
  route("/api/search", searchCards),
  route("/api/graph", getGraph),

  // ---- Pages (RSC, wrapped in the HTML Document) ----
  render(Document, [route("/", Home), route("/graph", GraphPage)]),
]);
