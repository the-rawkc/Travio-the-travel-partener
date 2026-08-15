import React from 'react';
import { useNotificationStore, Toast } from '../store/useNotificationStore';
import { X, CheckCircle, AlertTriangle, Info, AlertCircle } from 'lucide-react';

export const ToastContainer: React.FC = () => {
    const { toasts, removeToast } = useNotificationStore();

    if (toasts.length === 0) return null;

    const getIcon = (type: Toast['type']) => {
        switch (type) {
            case 'success':
                return <CheckCircle className="h-5 w-5 text-emerald-400" />;
            case 'error':
                return <AlertCircle className="h-5 w-5 text-red-400" />;
            case 'warning':
                return <AlertTriangle className="h-5 w-5 text-amber-400" />;
            case 'info':
            default:
                return <Info className="h-5 w-5 text-sky-400" />;
        }
    };

    const getBgColor = (type: Toast['type']) => {
        switch (type) {
            case 'success':
                return 'bg-slate-900/90 border-emerald-500/30';
            case 'error':
                return 'bg-slate-900/90 border-red-500/30';
            case 'warning':
                return 'bg-slate-900/90 border-amber-500/30';
            case 'info':
            default:
                return 'bg-slate-900/90 border-sky-500/30';
        }
    };

    return (
        <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-3 max-w-sm w-full px-4 sm:px-0">
            {toasts.map((toast) => (
                <div
                    key={toast.id}
                    className={`flex items-start gap-3 p-4 rounded-lg border backdrop-blur-md shadow-xl transition-all duration-300 transform translate-y-0 opacity-100 ${getBgColor(
                        toast.type
                    )}`}
                    role="alert"
                >
                    <div className="flex-shrink-0 mt-0.5">{getIcon(toast.type)}</div>

                    <div className="flex-1 text-sm font-medium text-slate-200">
                        {toast.message}
                    </div>

                    <button
                        onClick={() => removeToast(toast.id)}
                        className="flex-shrink-0 text-slate-400 hover:text-slate-200 transition-colors duration-150"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
            ))}
        </div>
    );
};
