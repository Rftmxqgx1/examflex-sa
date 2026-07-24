'use client'

import React, { useEffect } from 'react'
import { cn } from '@/lib/utils'
import { motion, AnimatePresence } from 'framer-motion'
import { X } from 'lucide-react'

interface EFModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  children: React.ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
  showClose?: boolean
  closeOnOverlay?: boolean
}

const sizeStyles = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' }

export function EFModal({ isOpen, onClose, title, children, size = 'md', showClose = true, closeOnOverlay = true }: EFModalProps) {
  useEffect(() => { if (isOpen) document.body.style.overflow = 'hidden'; else document.body.style.overflow = 'unset'; return () => { document.body.style.overflow = 'unset' } }, [isOpen])
  useEffect(() => { const handleEscape = (e: KeyboardEvent) => { if (e.key === 'Escape' && isOpen) onClose() }; document.addEventListener('keydown', handleEscape); return () => document.removeEventListener('keydown', handleEscape) }, [isOpen, onClose])

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} className="absolute inset-0 bg-ef-background-deep/80 backdrop-blur-sm" onClick={closeOnOverlay ? onClose : undefined} />
          <motion.div initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 20 }} transition={{ duration: 0.2 }} className={cn('relative w-full bg-ef-surface border border-ef-border rounded-xl shadow-card overflow-hidden', sizeStyles[size])}>
            {(title || showClose) && (
              <div className="flex items-center justify-between px-6 py-4 border-b border-ef-border">
                {title && <h2 className="text-h3 text-ef-white font-semibold">{title}</h2>}
                {showClose && <button onClick={onClose} className="p-1 rounded-lg text-ef-text-secondary hover:text-ef-white hover:bg-ef-surface-elevated transition-colors"><X className="w-5 h-5" /></button>}
              </div>
            )}
            <div className="p-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}
