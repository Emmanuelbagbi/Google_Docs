import { Id } from "../../../../convex/_generated/dataModel";
import { Document } from "@/app/documents/[documentId]/document";

import { preloadQuery } from "convex/nextjs";
import { auth } from "@clerk/nextjs/server";

import { api } from "../../../../convex/_generated/api";

// ✅ Fix: `params` must be { documentId: string }
interface DocumentIdPageProps {
  params: { documentId: string };
}

const DocumentIdPage = async ({ params }: DocumentIdPageProps) => {
  // ✅ Cast the string to Convex ID here
  const documentId = params.documentId as Id<"documents">;

  const { getToken } = await auth();
  const token = (await getToken({ template: "convex" })) ?? undefined;

  if (!token) {
    console.error("Unauthorized access attempt");
    throw new Error("Unauthorized");
  }

  console.log("Loading Document ... ");
  console.log("Document ID:", documentId);
  console.log("Token:", token);

  const preloadedDocument = await preloadQuery(
    api.documents.getById,
    { id: documentId },
    { token }
  );

  if (!preloadedDocument) {
    console.error("Document not found:", documentId);
    return <div>Document not found</div>;
  }

  return <Document preloadedDocument={preloadedDocument} />;
};

export default DocumentIdPage;
