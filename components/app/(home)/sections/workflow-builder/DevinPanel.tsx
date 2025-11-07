"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import type { Node } from "@xyflow/react";
import { X, Info } from "lucide-react";
import VariableReferencePicker from "./VariableReferencePicker";

interface DevinPanelProps {
  node: Node | null;
  nodes?: Node[];
  onClose: () => void;
  onDelete: (nodeId: string) => void;
  onUpdate: (nodeId: string, data: any) => void;
}

export default function DevinPanel({
  node,
  nodes,
  onClose,
  onDelete,
  onUpdate,
}: DevinPanelProps) {
  const nodeData = node?.data as any;

  // State for all fields
  const [action, setAction] = useState(nodeData?.devinAction || 'create_session');
  const [apiKey, setApiKey] = useState(nodeData?.devinApiKey || '');

  // Create Session fields
  const [prompt, setPrompt] = useState(nodeData?.devinPrompt || '');
  const [snapshotId, setSnapshotId] = useState(nodeData?.devinSnapshotId || '');
  const [playbookId, setPlaybookId] = useState(nodeData?.devinPlaybookId || '');
  const [unlisted, setUnlisted] = useState(nodeData?.devinUnlisted || false);
  const [idempotent, setIdempotent] = useState(nodeData?.devinIdempotent || false);

  // Send Message & Get Session Details fields
  const [sessionId, setSessionId] = useState(nodeData?.devinSessionId || '');
  const [message, setMessage] = useState(nodeData?.devinMessage || '');

  // Auto-save with debounce
  useEffect(() => {
    if (!node) return;

    const timeoutId = setTimeout(() => {
      onUpdate(node.id, {
        nodeType: 'devin',
        devinAction: action,
        devinApiKey: apiKey,
        // Create Session fields
        devinPrompt: prompt,
        devinSnapshotId: snapshotId,
        devinPlaybookId: playbookId,
        devinUnlisted: unlisted,
        devinIdempotent: idempotent,
        // Send Message & Get Session Details fields
        devinSessionId: sessionId,
        devinMessage: message,
      });
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [
    action,
    apiKey,
    prompt,
    snapshotId,
    playbookId,
    unlisted,
    idempotent,
    sessionId,
    message,
    node,
    onUpdate,
  ]);

  return (
    <AnimatePresence>
      {node && (
        <motion.aside
          initial={{ x: 400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 400, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed right-20 top-80 h-[calc(100vh-100px)] w-[calc(100vw-240px)] max-w-480 bg-accent-white border border-border-faint shadow-lg overflow-y-auto z-50 rounded-16"
        >
          {/* Header */}
          <div className="p-20 border-b border-border-faint sticky top-0 bg-accent-white z-10">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-title-h4 text-accent-black">Devin AI</h3>
                <p className="text-body-small text-black-alpha-48 mt-4">
                  AI-powered engineering assistant
                </p>
              </div>
              <button
                onClick={onClose}
                className="p-8 hover:bg-black-alpha-8 rounded-8 transition-colors"
              >
                <X className="w-16 h-16 text-black-alpha-48" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-20 space-y-24">
            {/* Action Selector */}
            <div>
              <label className="block text-label-small text-black-alpha-48 mb-8">
                Action
              </label>
              <select
                value={action}
                onChange={(e) => setAction(e.target.value)}
                className="w-full px-12 py-10 bg-background-base border border-border-faint rounded-8 text-body-medium focus:outline-none focus:border-heat-100 transition-colors"
              >
                <option value="create_session">Create Session</option>
                <option value="send_message">Send Message</option>
                <option value="get_session_details">Get Session Details</option>
              </select>
              <p className="text-body-small text-black-alpha-48 mt-8">
                {action === 'create_session' && 'Create a new Devin AI session with a prompt'}
                {action === 'send_message' && 'Send a message to an existing session'}
                {action === 'get_session_details' && 'Retrieve details of a specific session'}
              </p>
            </div>

            {/* API Key */}
            <div>
              <label className="block text-label-small text-black-alpha-48 mb-8">
                API Key *
              </label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="w-full px-12 py-10 bg-background-base border border-border-faint rounded-8 text-body-medium focus:outline-none focus:border-heat-100 transition-colors font-mono"
                placeholder="Enter your Devin API key"
              />
              <div className="flex items-start gap-8 mt-8 p-12 bg-blue-50 border border-blue-200 rounded-8">
                <Info className="w-14 h-14 text-blue-600 mt-2 flex-shrink-0" />
                <p className="text-body-small text-blue-800">
                  Get your API key from{' '}
                  <a
                    href="https://devin.ai/settings/api"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-blue-900"
                  >
                    Devin AI Settings
                  </a>
                </p>
              </div>
            </div>

            {/* Create Session Fields */}
            {action === 'create_session' && (
              <>
                <div>
                  <div className="flex items-center justify-between mb-8">
                    <label className="block text-label-small text-black-alpha-48">
                      Prompt *
                    </label>
                    <VariableReferencePicker
                      nodes={nodes || []}
                      currentNodeId={node?.id || ""}
                      onSelect={(ref) => setPrompt(prompt + ` {{${ref}}}`)}
                    />
                  </div>
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    className="w-full px-12 py-10 bg-background-base border border-border-faint rounded-8 text-body-medium focus:outline-none focus:border-heat-100 transition-colors resize-none"
                    rows={4}
                    placeholder="Enter instructions for Devin (supports {{variables}})"
                  />
                  <p className="text-body-small text-black-alpha-48 mt-8">
                    What would you like Devin to do? Use <code className="px-4 py-2 bg-black-alpha-8 rounded-4">{'{{variable}}'}</code> for dynamic values
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-8">
                    <label className="block text-label-small text-black-alpha-48">
                      Snapshot ID (Optional)
                    </label>
                    <VariableReferencePicker
                      nodes={nodes || []}
                      currentNodeId={node?.id || ""}
                      onSelect={(ref) => setSnapshotId(snapshotId + `{{${ref}}}`)}
                    />
                  </div>
                  <input
                    value={snapshotId}
                    onChange={(e) => setSnapshotId(e.target.value)}
                    className="w-full px-12 py-10 bg-background-base border border-border-faint rounded-8 text-body-medium focus:outline-none focus:border-heat-100 transition-colors"
                    placeholder="e.g., snapshot_abc123 (supports {{variables}})"
                  />
                  <p className="text-body-small text-black-alpha-48 mt-8">
                    Reference a prior session state to continue from
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-8">
                    <label className="block text-label-small text-black-alpha-48">
                      Playbook ID (Optional)
                    </label>
                    <VariableReferencePicker
                      nodes={nodes || []}
                      currentNodeId={node?.id || ""}
                      onSelect={(ref) => setPlaybookId(playbookId + `{{${ref}}}`)}
                    />
                  </div>
                  <input
                    value={playbookId}
                    onChange={(e) => setPlaybookId(e.target.value)}
                    className="w-full px-12 py-10 bg-background-base border border-border-faint rounded-8 text-body-medium focus:outline-none focus:border-heat-100 transition-colors"
                    placeholder="e.g., playbook_xyz789 (supports {{variables}})"
                  />
                  <p className="text-body-small text-black-alpha-48 mt-8">
                    Use a workflow template/playbook for structured tasks
                  </p>
                </div>

                <div className="space-y-12">
                  <label className="flex items-center gap-12 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={unlisted}
                      onChange={(e) => setUnlisted(e.target.checked)}
                      className="w-16 h-16 rounded-4 border-border-faint text-heat-100 focus:ring-heat-100"
                    />
                    <div className="flex-1">
                      <span className="text-body-medium text-accent-black">Unlisted</span>
                      <p className="text-body-small text-black-alpha-48">
                        Make this session private and unlisted
                      </p>
                    </div>
                  </label>

                  <label className="flex items-center gap-12 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={idempotent}
                      onChange={(e) => setIdempotent(e.target.checked)}
                      className="w-16 h-16 rounded-4 border-border-faint text-heat-100 focus:ring-heat-100"
                    />
                    <div className="flex-1">
                      <span className="text-body-medium text-accent-black">Idempotent</span>
                      <p className="text-body-small text-black-alpha-48">
                        Prevent duplicate sessions on retry
                      </p>
                    </div>
                  </label>
                </div>
              </>
            )}

            {/* Send Message Fields */}
            {action === 'send_message' && (
              <>
                <div>
                  <div className="flex items-center justify-between mb-8">
                    <label className="block text-label-small text-black-alpha-48">
                      Session ID *
                    </label>
                    <VariableReferencePicker
                      nodes={nodes || []}
                      currentNodeId={node?.id || ""}
                      onSelect={(ref) => setSessionId(sessionId + `{{${ref}}}`)}
                    />
                  </div>
                  <input
                    value={sessionId}
                    onChange={(e) => setSessionId(e.target.value)}
                    className="w-full px-12 py-10 bg-background-base border border-border-faint rounded-8 text-body-medium focus:outline-none focus:border-heat-100 transition-colors"
                    placeholder="Enter session ID (supports {{variables}})"
                  />
                  <p className="text-body-small text-black-alpha-48 mt-8">
                    The ID of the session to send the message to. Use <code className="px-4 py-2 bg-black-alpha-8 rounded-4">{'{{devinSessionId}}'}</code> from a previous Create Session node
                  </p>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-8">
                    <label className="block text-label-small text-black-alpha-48">
                      Message *
                    </label>
                    <VariableReferencePicker
                      nodes={nodes || []}
                      currentNodeId={node?.id || ""}
                      onSelect={(ref) => setMessage(message + ` {{${ref}}}`)}
                    />
                  </div>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full px-12 py-10 bg-background-base border border-border-faint rounded-8 text-body-medium focus:outline-none focus:border-heat-100 transition-colors resize-none"
                    rows={6}
                    placeholder="Enter your message to Devin (supports {{variables}})"
                  />
                  <p className="text-body-small text-black-alpha-48 mt-8">
                    The message to send to the Devin session
                  </p>
                </div>
              </>
            )}

            {/* Get Session Details Fields */}
            {action === 'get_session_details' && (
              <div>
                <div className="flex items-center justify-between mb-8">
                  <label className="block text-label-small text-black-alpha-48">
                    Session ID *
                  </label>
                  <VariableReferencePicker
                    nodes={nodes || []}
                    currentNodeId={node?.id || ""}
                    onSelect={(ref) => setSessionId(sessionId + `{{${ref}}}`)}
                  />
                </div>
                <input
                  value={sessionId}
                  onChange={(e) => setSessionId(e.target.value)}
                  className="w-full px-12 py-10 bg-background-base border border-border-faint rounded-8 text-body-medium focus:outline-none focus:border-heat-100 transition-colors"
                  placeholder="Enter session ID (supports {{variables}})"
                />
                <p className="text-body-small text-black-alpha-48 mt-8">
                  The ID of the session to retrieve details for. Use <code className="px-4 py-2 bg-black-alpha-8 rounded-4">{'{{devinSessionId}}'}</code> from a previous node
                </p>
              </div>
            )}

            {/* Help Text */}
            <div className="p-16 bg-black-alpha-8 rounded-8 border border-border-faint">
              <h4 className="text-label-small text-black-alpha-64 mb-8">💡 Variable Support</h4>
              <p className="text-body-small text-black-alpha-48 mb-8">
                All text fields support variable substitution using <code className="px-4 py-2 bg-accent-white rounded-4">{'{{variableName}}'}</code> syntax.
              </p>
              <p className="text-body-small text-black-alpha-48">
                Common variables: <code className="px-4 py-2 bg-accent-white rounded-4">{'{{lastOutput}}'}</code>, <code className="px-4 py-2 bg-accent-white rounded-4">{'{{devinSessionId}}'}</code>, <code className="px-4 py-2 bg-accent-white rounded-4">{'{{input}}'}</code>
              </p>
            </div>

            {/* Output Variables */}
            <div className="p-16 bg-blue-50 rounded-8 border border-blue-200">
              <h4 className="text-label-small text-blue-800 mb-12">📤 Output Variables</h4>
              <p className="text-body-small text-blue-700 mb-12">
                After this node executes, the following variables will be available for use in subsequent nodes:
              </p>

              {action === 'create_session' && (
                <div className="space-y-8">
                  <div className="bg-accent-white p-10 rounded-6">
                    <code className="text-body-small text-blue-900 font-mono">{'{{devinSessionId}}'}</code>
                    <p className="text-body-small text-black-alpha-48 mt-4">The ID of the created session</p>
                  </div>
                  <div className="bg-accent-white p-10 rounded-6">
                    <code className="text-body-small text-blue-900 font-mono">{'{{lastOutput.sessionUrl}}'}</code>
                    <p className="text-body-small text-black-alpha-48 mt-4">Direct URL to view the session</p>
                  </div>
                  <div className="bg-accent-white p-10 rounded-6">
                    <code className="text-body-small text-blue-900 font-mono">{'{{lastOutput.status}}'}</code>
                    <p className="text-body-small text-black-alpha-48 mt-4">Current status of the session</p>
                  </div>
                  <div className="bg-accent-white p-10 rounded-6">
                    <code className="text-body-small text-blue-900 font-mono">{'{{lastOutput.data}}'}</code>
                    <p className="text-body-small text-black-alpha-48 mt-4">Complete API response object</p>
                  </div>
                </div>
              )}

              {action === 'send_message' && (
                <div className="space-y-8">
                  <div className="bg-accent-white p-10 rounded-6">
                    <code className="text-body-small text-blue-900 font-mono">{'{{lastOutput.messageId}}'}</code>
                    <p className="text-body-small text-black-alpha-48 mt-4">The ID of the sent message</p>
                  </div>
                  <div className="bg-accent-white p-10 rounded-6">
                    <code className="text-body-small text-blue-900 font-mono">{'{{lastOutput.sessionId}}'}</code>
                    <p className="text-body-small text-black-alpha-48 mt-4">The session ID the message was sent to</p>
                  </div>
                  <div className="bg-accent-white p-10 rounded-6">
                    <code className="text-body-small text-blue-900 font-mono">{'{{lastOutput.status}}'}</code>
                    <p className="text-body-small text-black-alpha-48 mt-4">Status of the message</p>
                  </div>
                  <div className="bg-accent-white p-10 rounded-6">
                    <code className="text-body-small text-blue-900 font-mono">{'{{lastOutput.data}}'}</code>
                    <p className="text-body-small text-black-alpha-48 mt-4">Complete API response object</p>
                  </div>
                </div>
              )}

              {action === 'get_session_details' && (
                <div className="space-y-8">
                  <div className="bg-accent-white p-10 rounded-6">
                    <code className="text-body-small text-blue-900 font-mono">{'{{lastOutput.sessionId}}'}</code>
                    <p className="text-body-small text-black-alpha-48 mt-4">The session ID</p>
                  </div>
                  <div className="bg-accent-white p-10 rounded-6">
                    <code className="text-body-small text-blue-900 font-mono">{'{{lastOutput.sessionUrl}}'}</code>
                    <p className="text-body-small text-black-alpha-48 mt-4">Direct URL to view the session</p>
                  </div>
                  <div className="bg-accent-white p-10 rounded-6">
                    <code className="text-body-small text-blue-900 font-mono">{'{{lastOutput.status}}'}</code>
                    <p className="text-body-small text-black-alpha-48 mt-4">Current status of the session</p>
                  </div>
                  <div className="bg-accent-white p-10 rounded-6">
                    <code className="text-body-small text-blue-900 font-mono">{'{{lastOutput.prompt}}'}</code>
                    <p className="text-body-small text-black-alpha-48 mt-4">Original prompt of the session</p>
                  </div>
                  <div className="bg-accent-white p-10 rounded-6">
                    <code className="text-body-small text-blue-900 font-mono">{'{{lastOutput.messages}}'}</code>
                    <p className="text-body-small text-black-alpha-48 mt-4">Array of all messages in the session</p>
                  </div>
                  <div className="bg-accent-white p-10 rounded-6">
                    <code className="text-body-small text-blue-900 font-mono">{'{{lastOutput.data}}'}</code>
                    <p className="text-body-small text-black-alpha-48 mt-4">Complete API response object</p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="p-20 border-t border-border-faint bg-accent-white sticky bottom-0">
            <button
              onClick={() => {
                if (window.confirm('Are you sure you want to delete this node?')) {
                  onDelete(node.id);
                  onClose();
                }
              }}
              className="w-full px-16 py-10 text-body-medium text-red-600 hover:bg-red-50 rounded-8 transition-colors"
            >
              Delete Node
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
