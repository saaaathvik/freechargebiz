import React from "react";

export default function Loading() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-white">
            <div className="w-12 h-12 border-4 border-fc-orange border-t-transparent rounded-full animate-spin"></div>
        </div>
    );
}
