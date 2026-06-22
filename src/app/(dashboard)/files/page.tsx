"use client";

import { useState } from "react";
import { cn, formatDate } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PageHeader } from "@/components/ui/page-header";
import { Modal } from "@/components/ui/modal";
import { mockDocuments, mockFolders } from "@/lib/mock-data";
import { motion } from "framer-motion";
import {
  FolderOpen,
  Plus,
  Upload,
  Search,
  ArrowLeft,
  FileText,
  FileSpreadsheet,
  File,
  MoreHorizontal,
  Grid3X3,
  List,
  Pencil,
  Trash2,
  Eye,
  Download,
  Move,
  Shield,
  BookOpen,
  DollarSign,
  FileSignature,
  Users,
  Settings,
  HelpCircle,
} from "lucide-react";

const folderIcons: Record<string, React.ReactNode> = {
  Policies: <Shield className="w-5 sm:w-6 h-5 sm:h-6" />,
  SOPs: <BookOpen className="w-5 sm:w-6 h-5 sm:h-6" />,
  Pricing: <DollarSign className="w-5 sm:w-6 h-5 sm:h-6" />,
  Contracts: <FileSignature className="w-5 sm:w-6 h-5 sm:h-6" />,
  HR: <Users className="w-5 sm:w-6 h-5 sm:h-6" />,
  Operations: <Settings className="w-5 sm:w-6 h-5 sm:h-6" />,
  FAQs: <HelpCircle className="w-5 sm:w-6 h-5 sm:h-6" />,
};

const getFileIcon = (type: string) => {
  switch (type) {
    case "pdf": return <FileText className="w-4 sm:w-5 h-4 sm:h-5 text-red-500" />;
    case "xlsx": case "csv": return <FileSpreadsheet className="w-4 sm:w-5 h-4 sm:h-5 text-green-600" />;
    case "doc": return <FileText className="w-4 sm:w-5 h-4 sm:h-5 text-blue-600" />;
    default: return <File className="w-4 sm:w-5 h-4 sm:h-5 text-slate-400" />;
  }
};

export default function FilesPage() {
  const [activeFolder, setActiveFolder] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [showNewFolderModal, setShowNewFolderModal] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const folderDocuments = activeFolder
    ? mockDocuments.filter((d) => d.folder === activeFolder)
    : [];

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <PageHeader
        title="Documents"
        description="Organize and manage your files and folders."
        action={
          <div className="flex items-center gap-1.5 sm:gap-2">
            <Button variant="outline" onClick={() => setShowNewFolderModal(true)} className="gap-1.5 sm:gap-2" size="sm">
              <Plus className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
              <span className="hidden sm:inline">New Folder</span>
            </Button>
            <Button className="gap-1.5 sm:gap-2" size="sm">
              <Upload className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
              <span className="hidden xs:inline">Upload Files</span>
              <span className="xs:hidden">Upload</span>
            </Button>
          </div>
        }
      />

      {/* Search & View Toggle */}
      <div className="flex items-center gap-2 sm:gap-3 mb-4 sm:mb-6">
        <Input
          placeholder="Search files and folders..."
          icon={<Search className="w-4 h-4" />}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1 max-w-sm"
        />
        <div className="flex items-center gap-1 bg-slate-100 rounded-lg p-0.5 sm:p-1 ml-auto shrink-0">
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

      {/* Breadcrumb */}
      {activeFolder && (
        <div className="flex items-center gap-2 mb-3 sm:mb-4 flex-wrap">
          <button
            onClick={() => setActiveFolder(null)}
            className="flex items-center gap-1 sm:gap-1.5 text-xs sm:text-sm text-primary-600 hover:text-primary-700"
          >
            <ArrowLeft className="w-3.5 sm:w-4 h-3.5 sm:h-4" />
            All Folders
          </button>
          <span className="text-slate-400">/</span>
          <span className="text-xs sm:text-sm font-medium text-slate-700">{activeFolder}</span>
          <Badge variant="outline" size="sm">{folderDocuments.length} files</Badge>
        </div>
      )}

      {/* Folders Grid */}
      {!activeFolder ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4">
          {mockFolders.map((folder) => (
            <Card
              key={folder.id}
              hover
              padding="none"
              className="cursor-pointer group"
            >
              <button
                onClick={() => setActiveFolder(folder.name)}
                className="w-full p-4 sm:p-5 text-center"
              >
                <div
                  className="w-11 h-11 sm:w-14 sm:h-14 mx-auto rounded-xl sm:rounded-2xl flex items-center justify-center mb-2 sm:mb-3 transition-transform group-hover:scale-110"
                  style={{ backgroundColor: `${folder.color}15`, color: folder.color }}
                >
                  {folderIcons[folder.name] || <FolderOpen className="w-5 sm:w-6 h-5 sm:h-6" />}
                </div>
                <h3 className="font-medium text-xs sm:text-sm text-slate-900 mb-0.5">{folder.name}</h3>
                <p className="text-[10px] sm:text-xs text-slate-500">{folder.count} files</p>
              </button>
            </Card>
          ))}
        </div>
      ) : (
        /* Files in folder */
        viewMode === "grid" ? (
          <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4">
            {folderDocuments.map((doc) => (
              <Card key={doc.id} hover padding="none" className="group">
                <div className="p-3 sm:p-4">
                  <div className="flex items-start justify-between mb-2 sm:mb-3">
                    <div className="p-2 sm:p-2.5 rounded-lg bg-slate-50">
                      {getFileIcon(doc.type)}
                    </div>
                    <button className="p-1 rounded-lg hover:bg-slate-100 opacity-0 group-hover:opacity-100 transition-opacity">
                      <MoreHorizontal className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-slate-400" />
                    </button>
                  </div>
                  <h3 className="font-medium text-xs sm:text-sm text-slate-900 mb-1 truncate">{doc.name}</h3>
                  <div className="flex items-center gap-1.5 sm:gap-2 text-[10px] sm:text-xs text-slate-500">
                    <span>{doc.size}</span>
                    <span>·</span>
                    <span>{formatDate(doc.uploadedAt)}</span>
                  </div>
                </div>
                <div className="px-3 sm:px-4 py-2 sm:py-2.5 bg-slate-50/50 border-t border-slate-100 flex items-center gap-0.5 sm:gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button className="p-1 rounded hover:bg-slate-200 text-slate-400" title="View"><Eye className="w-3 sm:w-3.5 h-3 sm:h-3.5" /></button>
                  <button className="p-1 rounded hover:bg-slate-200 text-slate-400" title="Download"><Download className="w-3 sm:w-3.5 h-3 sm:h-3.5" /></button>
                  <button className="p-1 rounded hover:bg-slate-200 text-slate-400 hidden sm:block" title="Move"><Move className="w-3 sm:w-3.5 h-3 sm:h-3.5" /></button>
                  <button className="p-1 rounded hover:bg-slate-200 text-slate-400 hidden sm:block" title="Edit"><Pencil className="w-3 sm:w-3.5 h-3 sm:h-3.5" /></button>
                  <button className="p-1 rounded hover:bg-red-50 text-slate-400 hover:text-red-500 ml-auto" title="Delete"><Trash2 className="w-3 sm:w-3.5 h-3 sm:h-3.5" /></button>
                </div>
              </Card>
            ))}
            {folderDocuments.length === 0 && (
              <div className="col-span-full py-12 sm:py-16 text-center">
                <FolderOpen className="w-10 sm:w-12 h-10 sm:h-12 text-slate-300 mx-auto mb-2 sm:mb-3" />
                <p className="text-xs sm:text-sm text-slate-500">This folder is empty</p>
              </div>
            )}
          </div>
        ) : (
          <Card padding="none">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-100">
                    <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase">Name</th>
                    <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase hidden sm:table-cell">Size</th>
                    <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase hidden md:table-cell">Uploaded</th>
                    <th className="text-left px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase hidden lg:table-cell">Uploaded By</th>
                    <th className="text-right px-3 sm:px-4 py-2.5 sm:py-3 text-[10px] sm:text-xs font-semibold text-slate-500 uppercase">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {folderDocuments.map((doc) => (
                    <tr key={doc.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                      <td className="px-3 sm:px-4 py-2.5 sm:py-3">
                        <div className="flex items-center gap-2 sm:gap-3">
                          {getFileIcon(doc.type)}
                          <span className="text-xs sm:text-sm font-medium text-slate-900 truncate max-w-[150px] sm:max-w-none">{doc.name}</span>
                        </div>
                      </td>
                      <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-slate-500 hidden sm:table-cell">{doc.size}</td>
                      <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-slate-500 hidden md:table-cell">{formatDate(doc.uploadedAt)}</td>
                      <td className="px-3 sm:px-4 py-2.5 sm:py-3 text-xs sm:text-sm text-slate-500 hidden lg:table-cell truncate max-w-[120px]">{doc.uploadedBy}</td>
                      <td className="px-3 sm:px-4 py-2.5 sm:py-3">
                        <div className="flex items-center justify-end gap-0.5 sm:gap-1">
                          <button className="p-1 sm:p-1.5 rounded-lg hover:bg-slate-100 text-slate-400"><Eye className="w-3 sm:w-3.5 h-3 sm:h-3.5" /></button>
                          <button className="p-1 sm:p-1.5 rounded-lg hover:bg-slate-100 text-slate-400"><Download className="w-3 sm:w-3.5 h-3 sm:h-3.5" /></button>
                          <button className="p-1 sm:p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500"><Trash2 className="w-3 sm:w-3.5 h-3 sm:h-3.5" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )
      )}

      {/* New Folder Modal */}
      <Modal open={showNewFolderModal} onClose={() => setShowNewFolderModal(false)} title="Create New Folder" size="sm">
        <div className="space-y-3 sm:space-y-4">
          <div>
            <label className="block text-xs sm:text-sm font-medium text-slate-700 mb-1">Folder Name</label>
            <Input placeholder="Enter folder name" />
          </div>
          <div className="flex flex-col-reverse sm:flex-row justify-end gap-2">
            <Button variant="outline" onClick={() => setShowNewFolderModal(false)}>Cancel</Button>
            <Button onClick={() => setShowNewFolderModal(false)}>Create</Button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
}
