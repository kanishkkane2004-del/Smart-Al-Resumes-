import React, { useRef, useState } from "react";
import { Bold, Italic, ListOrdered, List, Code as CodeIcon, Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

interface MarkdownEditorProps {
  value: string;
  onChange: (value: string) => void;
  onImprove?: () => Promise<void>;
  isImproving?: boolean;
  placeholder?: string;
  className?: string;
}

export function MarkdownEditor({ 
  value, 
  onChange, 
  onImprove, 
  isImproving, 
  placeholder, 
  className 
}: MarkdownEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const insertMarkdown = (prefix: string, suffix: string = "") => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end);
    const before = value.substring(0, start);
    const after = value.substring(end);

    const newValue = before + prefix + selectedText + suffix + after;
    onChange(newValue);

    // Reset focus and selection
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + prefix.length,
        end + prefix.length
      );
    }, 0);
  };

  const insertList = (type: 'ordered' | 'bullet') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end);
    
    // Default to start of line if no selection
    if (!selectedText) {
      const prefix = type === 'ordered' ? '1. ' : '* ';
      insertMarkdown(prefix, "");
      return;
    }

    const lines = selectedText.split('\n');
    const listText = lines.map((line, i) => {
      if (type === 'ordered') {
        if (/^\d+\./.test(line)) return line;
        return `${i + 1}. ${line.trim()}`;
      } else {
        if (/^[*]/.test(line)) return line;
        return `* ${line.trim()}`;
      }
    }).join('\n');
    
    const before = value.substring(0, start);
    const after = value.substring(end);
    
    onChange(before + listText + after);
    
    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start, start + listText.length);
    }, 0);
  };

  const insertCodeBlock = () => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end);

    const prefix = "```\n";
    const suffix = "\n```";
    
    const before = value.substring(0, start);
    const after = value.substring(end);
    
    const newValue = before + prefix + (selectedText || "code here") + suffix + after;
    onChange(newValue);

    setTimeout(() => {
      textarea.focus();
      if (!selectedText) {
        textarea.setSelectionRange(start + prefix.length, start + prefix.length + 9);
      } else {
        textarea.setSelectionRange(start + prefix.length, start + prefix.length + selectedText.length);
      }
    }, 0);
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-1 p-1 bg-slate-100/80 backdrop-blur-sm rounded-xl border border-slate-200 w-fit shadow-sm">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-slate-600 hover:text-blue-600 hover:bg-white transition-all rounded-lg"
          onClick={() => insertMarkdown("**", "**")}
          title="Bold (Ctrl+B)"
        >
          <Bold className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-slate-600 hover:text-blue-600 hover:bg-white transition-all rounded-lg"
          onClick={() => insertMarkdown("*", "*")}
          title="Italic (Ctrl+I)"
        >
          <Italic className="w-4 h-4" />
        </Button>
        <div className="w-[1px] h-4 bg-slate-200 mx-1" />
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-slate-600 hover:text-blue-600 hover:bg-white transition-all rounded-lg"
          onClick={() => insertList('bullet')}
          title="Bulleted List"
        >
          <List className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-slate-600 hover:text-blue-600 hover:bg-white transition-all rounded-lg"
          onClick={() => insertList('ordered')}
          title="Numbered List"
        >
          <ListOrdered className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-slate-600 hover:text-blue-600 hover:bg-white transition-all rounded-lg"
          onClick={insertCodeBlock}
          title="Code Block"
        >
          <CodeIcon className="w-4 h-4" />
        </Button>
        {onImprove && (
          <>
            <div className="w-[1px] h-4 bg-slate-200 mx-1" />
            <Button
              variant="ghost"
              size="icon"
              className={cn(
                "h-8 w-8 transition-all rounded-lg",
                isImproving ? "text-blue-500 bg-blue-50 animate-pulse" : "text-amber-500 hover:text-amber-600 hover:bg-amber-50"
              )}
              onClick={onImprove}
              disabled={isImproving || !value.trim()}
              title="AI Smart Improve"
            >
              {isImproving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            </Button>
          </>
        )}
      </div>
      <Textarea
        ref={textareaRef}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
          "input-box bg-white text-sm min-h-[150px] font-sans focus:ring-2 focus:ring-blue-500/20",
          className
        )}
        onKeyDown={(e) => {
          if (e.ctrlKey || e.metaKey) {
            if (e.key === 'b') {
              e.preventDefault();
              insertMarkdown("**", "**");
            } else if (e.key === 'i') {
              e.preventDefault();
              insertMarkdown("*", "*");
            }
          }
        }}
      />
    </div>
  );
}
