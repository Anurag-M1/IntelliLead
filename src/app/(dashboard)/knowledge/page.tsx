"use client";

import { useState } from "react";
import { cn, getStatusColor, formatDate } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { Modal } from "@/components/ui/modal";
import { mockDocuments } from "@/lib/mock-data";
import { motion } from "framer-motion";
import {
  Search,
  Grid3X3,
  List,
  Upload,
  FileText,
  FileSpreadsheet,
  File,
  Eye,
  Pencil,
  RefreshCw,
  Trash2,
  FolderOpen,
  ArrowUpDown,
} from "lucide-react";

type ViewMode = "grid" | "list";

const getFileIcon = (type: string) => {
  switch (type) {
    case "pdf": return <FileText className="w-4 sm:w-5 h-4 sm:h-5 text-red-500" />;
    case "xlsx": case "csv": return <FileSpreadsheet className="w-4 sm:w-5 h-4 sm:h-5 text-green-600" />;
    case "doc": return <FileText className="w-4 sm:w-5 h-4 sm:h-5 text-blue-600" />;
    default: return <File className="w-4 sm:w-5 h-4 sm:h-5 text-slate-400" />;
  }
};

const categories = ["All", "HR", "Operations", "Finance", "Legal", "Safety", "Support", "Technical"];

export default function KnowledgePage() {
  const [viewMode, setViewMode] = useState<ViewMode>("list");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [showUploadModal, setShowUploadModal] = useState(false);

  const filteredDocs = mockDocuments.filter((doc) => {
    if (activeCategory !== "All" && doc.category !== activeCategory) return false;
    if (searchQuery && !doc.name.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <PageHeader
        title="Knowledge Base"
        description="Manage your organization's knowledge documents and AI training data."
        action={
          <Button onClick={() => setShowUploadModal(true)} className="gap-1.5 sm:gap-2" size="sm">
            <Upload className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
            <span className="hidden xs:inline">Upload Document</span>
            <span className="xs:hidden">Upload</span>
          </Button>
        }
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 mb-4 sm:mb-6">
        <Input
          placeholder="Search documents..."
          icon={<Search className="w-4 h-4" />}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full sm:max-w-xs"
        />
        <div className="flex items-center gap-1.5 sm:gap-2 flex-1 overflow-x-auto pb-1 -mx-3 px-3 sm:mx-0 sm:px-0 scrollbar-hide">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={cn(
                "px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[10px] sm:text-xs font-medium whitespace-nowrap transition-colors shrink-0",
                activeCategory === cat
                  ? "bg-primary-600 text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200"
              )}
            >
              {cat}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-0.5 sm:p-1 shrink-0">
          <button
            onClick={() => setViewMode("grid")}
            className={cn("p-1 sm:p-1.5 rounded-md transition-colors", viewMode === "grid" ? "bg-white shadow-sm" : "")}
          >
            <Grid3X3 className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-slate-600" />
          </button>
          <button
            onClick={() => setViewMode("list")}
            className={cn("p-1 sm:p-1.5 rounded-md transition-colors", viewMode === "list" ? "bg-white shadow-sm" : "")}
          >
            <List className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-slate-600" />
          </button>
        </div>
      </div>

      {/* Grid View */}
      {viewMode === "grid" ? (
        <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
          {filteredDocs.map((doc) => (
            <Card key={doc.id} hover padding="none">
              <div className="p-3 sm:p-4">
                <div className="flex items-start justify-between mb-2 sm:mb-3">
                  <div className="p-2 sm:p-2.5 rounded-lg bg-slate-50">
                    {getFileIcon(doc.type)}
                  </div>
                  <Badge variant={doc.status === "indexed" ? "success" : doc.status === "processing" ? "warning" : "default"} size="sm">
                    {doc.status}
                  </Badge>
                </div>
                <h3 className="font-medium text-xs sm:text-sm text-slate-900 mb-1 line-clamp-2">{doc.name}</h3>
                <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs text-slate-500 mb-2 sm:mb-3 flex-wrap">
                  <span>{doc.type.toUpperCase()}</span>
                  <span>·</span>
                  <span>{doc.size}</span>
                  <span>·</span>
                  <span>v{doc.version}</span>
                </div>
                <div className="flex items-center justify-between pt-2 sm:pt-3 border-t border-slate-100">
                  <div className="flex items-center gap-1 sm:gap-1.5">
                    <FolderOpen className="w-2.5 sm:w-3 h-2.5 sm:h-3 text-slate-400" />
                    <span className="text-[10px] sm:text-xs text-slate-500">{doc.folder}</span>
                  </div>
                  <span className="text-[10px] sm:text-xs text-slate-400">{doc.chunks} chunks</span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        /* List View */
        <Card padding="none">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase">
                    <button className="flex items-center gap-1">
                      Document Name <ArrowUpDown className="w-2.5 sm:w-3 h-2.5 sm:h-3" />
                    </button>
                  </th>
                  <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase hidden md:table-cell">Type</th>
                  <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase hidden lg:table-cell">Category</th>
                  <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase hidden md:table-cell">Version</th>
                  <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase">Status</th>
                  <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase hidden lg:table-cell">Upload Date</th>
                  <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase hidden xl:table-cell">Chunks</th>
                  <th className="text-right px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredDocs.map((doc) => (
                  <tr key={doc.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                    <td className="px-3 sm:px-4 py-2.5 sm:py-3">
                      <div className="flex items-center gap-2 sm:gap-3">
                        {getFileIcon(doc.type)}
                        <div className="min-w-0">
                          <p className="text-xs sm:text-sm font-medium text-slate-900 truncate max-w-[150px] sm:max-w-[200px]">{doc.name}</p>
                          <p className="text-[10px] sm:text-xs text-slate-500 md:hidden">{doc.type.toUpperCase()} · {doc.size}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-slate-600 hidden md:table-cell uppercase">{doc.type}</td>
                    <td className="px-3 sm:px-4 py-2.5 sm:py-3 hidden lg:table-cell"><Badge variant="outline" size="sm">{doc.category}</Badge></td>
                    <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-slate-600 hidden md:table-cell">v{doc.version}</td>
                    <td className="px-3 sm:px-4 py-2.5 sm:py-3">
                      <span className={cn("text-[10px] sm:text-xs font-medium px-1.5 sm:px-2 py-0.5 rounded-full", getStatusColor(doc.status))}>{doc.status}</span>
                    </td>
                    <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-slate-500 hidden lg:table-cell">{formatDate(doc.uploadedAt)}</td>
                    <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-slate-600 hidden xl:table-cell">{doc.chunks}</td>
                    <td className="px-3 sm:px-4 py-2.5 sm:py-3">
                      <div className="flex items-center justify-end gap-0.5 sm:gap-1">
                        <button className="p-1 sm:p-1.5 rounded-lg hover:bg-slate-100 text-slate-400" title="View">
                          <Eye className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                        </button>
                        <button className="p-1 sm:p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hidden sm:block" title="Edit">
                          <Pencil className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                        </button>
                        <button className="p-1 sm:p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hidden md:block" title="Reindex">
                          <RefreshCw className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                        </button>
                        <button className="p-1 sm:p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500 hidden md:block" title="Delete">
                          <Trash2 className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Upload Modal */}
      <Modal open={showUploadModal} onClose={() => setShowUploadModal(false)} title="Upload Document" size="md">
        <div className="space-y-3 sm:space-y-4">
          <div className="border-2 border-dashed border-slate-200 rounded-xl p-6 sm:p-8 text-center hover:border-primary-300 transition-colors cursor-pointer">
            <Upload className="w-8 sm:w-10 h-8 sm:h-10 text-slate-400 mx-auto mb-2 sm:mb-3" />
            <p className="text-xs sm:text-sm font-medium text-slate-700 mb-1">Drag and drop your file here</p>
            <p className="text-[10px] sm:text-xs text-slate-400">or click to browse. Supports PDF, DOC, XLSX, CSV, TXT</p>
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Category</label>
            <select className="w-full h-8 sm:h-9 px-3 rounded-lg border border-slate-200 text-xs sm:text-sm">
              {categories.filter(c => c !== "All").map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Folder</label>
            <select className="w-full h-8 sm:h-9 px-3 rounded-lg border border-slate-200 text-xs sm:text-sm">
              <option>Policies</option>
              <option>SOPs</option>
              <option>Pricing</option>
              <option>Contracts</option>
              <option>HR</option>
              <option>Operations</option>
              <option>FAQs</option>
            </select>
          </div>
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2 pt-2">
            <Button variant="outline" onClick={() => setShowUploadModal(false)}>Cancel</Button>
            <Button onClick={() => setShowUploadModal(false)}>Upload</Button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
}
