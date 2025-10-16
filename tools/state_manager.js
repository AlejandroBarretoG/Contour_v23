// tools/state_manager.js
(function() {
    'use strict';
    window.FancyBorderTools = window.FancyBorderTools || {};

    class RadiusStateManager {
        constructor() {
            this.state = {
                mode: 'advanced', 
                radii: {
                    // Valores iniciales de 48%
                    tlh: 48, tlv: 48, trh: 48, trv: 48,
                    brh: 48, brv: 48, blh: 48, blv: 48,
                },
                simpleRadii: { top: 50, bottom: 50, left: 50, right: 50 },
            };
            this._runMappingLogic();
        }

        getState() {
            return this.state;
        }
        
        updateState(newStatePart) {
            this.state = { ...this.state, ...newStatePart };
            
            // CORRECCIÓN: Solo ejecutar mapeo si se actualizó un valor de radio, no solo el modo.
            const radiiUpdated = newStatePart.radii || newStatePart.simpleRadii;
            
            if (radiiUpdated) {
                this._runMappingLogic();
            }
            
            this._dispatchEvent('stateChange', { state: this.state });
        }
        
        mapAdvancedToSimple() {
            const { radii } = this.state;
            this.state.simpleRadii.top = Math.round((radii.tlh + (100 - radii.trh)) / 2);
            this.state.simpleRadii.bottom = Math.round((radii.blh + (100 - radii.brh)) / 2);
            this.state.simpleRadii.left = Math.round((radii.tlv + (100 - radii.blv)) / 2);
            this.state.simpleRadii.right = Math.round((radii.trv + (100 - radii.brv)) / 2);
        }

        mapSimpleToAdvanced() {
            const { simpleRadii } = this.state;
            
            // CORRECCIÓN: Aplicar -2 de offset a todos los radios calculados
            const offset = 2;
            
            // Radios que siguen el valor (Superior Izquierda, Superior Derecha V, Inferior Izquierda H, etc.)
            this.state.radii.tlh = simpleRadii.top - offset;
            this.state.radii.tlv = simpleRadii.left - offset;
            this.state.radii.trv = simpleRadii.right - offset;
            this.state.radii.blh = simpleRadii.bottom - offset;
            
            // Radios que siguen el valor complementario (100 - R)
            this.state.radii.trh = (100 - simpleRadii.top) - offset;
            this.state.radii.brh = (100 - simpleRadii.bottom) - offset;
            this.state.radii.blv = (100 - simpleRadii.left) - offset;
            this.state.radii.brv = (100 - simpleRadii.right) - offset;

            // Nota: En un entorno de producción, se recomienda aplicar Math.max(0, Math.min(100, value))
            // para asegurar que los radios no salgan del rango 0-100.
        }

        _runMappingLogic() {
            if (this.state.mode === 'simple') {
                 this.mapSimpleToAdvanced();
            } else {
                 this.mapAdvancedToSimple();
            }
        }
        
        generateCss() {
             const { radii } = this.state;
             return `border-radius: ${radii.tlh}% ${radii.trh}% ${radii.brh}% ${radii.blh}% / ${radii.tlv}% ${radii.trv}% ${radii.brv}% ${radii.blv}%;`;
        }

        _dispatchEvent(eventName, detail) {
            const event = new CustomEvent(eventName, { detail, bubbles: true });
            document.dispatchEvent(event);
        }
    }

    window.FancyBorderTools.RadiusStateManager = RadiusStateManager;
})();