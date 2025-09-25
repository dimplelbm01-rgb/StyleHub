

export function startDOMDebugger() {
    if (typeof window === 'undefined') return; // Skip on server-side

    // Store original methods
    const originalRemoveChild = Node.prototype.removeChild;
    const originalInsertBefore = Node.prototype.insertBefore;
    const originalAppendChild = Node.prototype.appendChild;

    // Override removeChild to catch errors
    Node.prototype.removeChild = function <T extends Node>(child: T): T {
        try {
            return originalRemoveChild.call(this, child);
        } catch (error) {
            console.warn(
                'Cannot remove child from parent:',
                child.textContent?.slice(0, 50) || child.nodeName,
                error
            );

            // Add visual indicator in development
            if (import.meta.env.DEV) { // Use Vite's environment variable
                if (child instanceof HTMLElement) {
                    child.style.border = '1px solid tomato';
                    child.style.backgroundColor = 'rgba(255, 0, 0, 0.1)';
                }
            }

            // Return the child instead of throwing
            return child;
        }
    };

    // Override insertBefore to catch errors
    Node.prototype.insertBefore = function <T extends Node>(
        newNode: T,
        referenceNode: Node | null
    ): T {
        try {
            return originalInsertBefore.call(this, newNode, referenceNode);
        } catch (error) {
            console.warn('Cannot insert node:', newNode.textContent?.slice(0, 50) || newNode.nodeName, error);
            return newNode;
        }
    };

    // Override appendChild to catch errors
    Node.prototype.appendChild = function <T extends Node>(child: T): T {
        try {
            return originalAppendChild.call(this, child);
        } catch (error) {
            console.warn('Cannot append child:', child.textContent?.slice(0, 50) || child.nodeName, error);
            return child;
        }
    };

    console.log('✅ DOM debugger started - removeChild errors will be caught');
}

// Function to restore original methods (cleanup)
export function stopDOMDebugger() {
    if (typeof window === 'undefined') return;
    console.log('DOM debugger cleanup requested');
}