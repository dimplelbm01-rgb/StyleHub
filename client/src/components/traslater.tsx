import { useEffect, useRef } from "react";
import { useRegional } from "@/contexts/regional-context";


import { Component, ReactNode } from "react";

// Global state to track initialization
let globalTranslateElement: HTMLDivElement | null = null;
let isGloballyInitialized = false;
let scriptLoaded = false;

// Function to create the translate element outside React's control
const createPersistentTranslateElement = () => {
    if (globalTranslateElement) {
        return globalTranslateElement;
    }

    // Create the element
    globalTranslateElement = document.createElement("div");
    globalTranslateElement.id = "google_translate_element_persistent";
    globalTranslateElement.style.cssText = "display: inline-block;";

    return globalTranslateElement;
};

// Function to initialize Google Translate
const initializeGoogleTranslate = (defaultLanguage: string) => {
    if (isGloballyInitialized || !globalTranslateElement) return;
    if ((window as any).google?.translate?.TranslateElement) {
        try {
            // Clear any existing content
            globalTranslateElement.innerHTML = "";

            new (window as any).google.translate.TranslateElement(
                {
                    pageLanguage: defaultLanguage,
                    autoDisplay: false,
                },
                globalTranslateElement.id,
            );
            isGloballyInitialized = true;
        } catch (error) {
            console.error("Google Translate initialization error:", error);
        }
    }
};

// Load Google Translate script
const loadGoogleTranslateScript = (defaultLanguage: string) => {
    if (scriptLoaded || document.querySelector("#google-translate-script")) {
        return;
    }

    const script = document.createElement("script");
    script.id = "google-translate-script";
    script.src =
        "//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
    script.async = true;

    // Define the callback function
    (window as any).googleTranslateElementInit = () => {
        initializeGoogleTranslate(defaultLanguage);
    };

    script.onload = () => {
        scriptLoaded = true;
    };

    document.head.appendChild(script);
};

// Inject custom styles
const injectCustomStyles = () => {
    if (document.querySelector("#google-translate-custom-style")) {
        return;
    }

    const style = document.createElement("style");
    style.id = "google-translate-custom-style";
    style.innerHTML = `
    .goog-logo-link, .goog-te-gadget span, .goog-te-banner-frame, .goog-te-balloon-frame {
      display: none !important;
    }
    .goog-te-gadget {
      font-size: 0 !important;
    }
    #google_translate_element_persistent select {
      background-color: white;
      border: 1px solid #ccc;
      border-radius: 6px;
      padding: 4px 8px;
      font-size: 14px;
      color: #333;
      outline: none;
      cursor: pointer;
    }
    #google_translate_element_persistent select:hover {
      border-color: #888;
    }

    /* Dark mode styles */
    [data-theme="dark"] #google_translate_element_persistent select,
    .dark #google_translate_element_persistent select {
      background-color: #374151;
      border-color: #4B5563;
      color: #F9FAFB;
    }

    [data-theme="dark"] #google_translate_element_persistent select:hover,
    .dark #google_translate_element_persistent select:hover {
      border-color: #6B7280;
    }
  `;
    document.head.appendChild(style);
};

export function LanguageSwitcher() {
    const containerRef = useRef<HTMLDivElement>(null);
    const hasAttached = useRef(false);
    const { settings } = useRegional();
    
    // Use the defaultLanguage from regional settings
    const defaultLanguage = settings?.defaultLanguage || "en";

    useEffect(() => {
        // Inject styles
        injectCustomStyles();

        // Load script with the current defaultLanguage
        loadGoogleTranslateScript(defaultLanguage);

        // Create or get the persistent element
        const persistentElement = createPersistentTranslateElement();

        // Attach to current container if not already attached
        if (containerRef.current && !hasAttached.current) {
            containerRef.current.appendChild(persistentElement);
            hasAttached.current = true;

            // Initialize if script is already loaded
            if ((window as any).google?.translate?.TranslateElement) {
                initializeGoogleTranslate(defaultLanguage);
            }
        }

        // Cleanup function
        return () => {
            if (containerRef.current && hasAttached.current && globalTranslateElement) {
                try {
                    containerRef.current.removeChild(globalTranslateElement);
                } catch (error) {
                    console.error('Error removing translate element:', error);
                }
            }
            hasAttached.current = false;
        };
    }, [defaultLanguage]);

    // Effect to handle script loading
    useEffect(() => {
        const checkAndInit = () => {
            if (
                (window as any).google?.translate?.TranslateElement &&
                !isGloballyInitialized
            ) {
                initializeGoogleTranslate(defaultLanguage);
            }
        };

        // Check periodically if script has loaded
        const interval = setInterval(checkAndInit, 500);

        // Clear interval after 10 seconds to avoid infinite checking
        setTimeout(() => clearInterval(interval), 10000);

        return () => clearInterval(interval);
    }, [defaultLanguage]);


    
    return (
        <div
            ref={containerRef}
            style={{ display: "inline-block", minWidth: "120px" }}
            suppressHydrationWarning={true}
        />
    );
}





interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
}

export default class BrowserTranslateErrorCatcher extends Component<Props, State> {
    state: State = { hasError: false };

    componentDidCatch(error: Error) {
        if (error.message.includes("Failed to execute")) {
            // Handle the error gracefully
            this.setState({ hasError: true });
        } else {
            throw error;
        }
    }

    render() {
        return this.props.children;
    }
}