import { createPluginUI } from 'molstar/lib/mol-plugin-ui';
import { renderReact18 } from 'molstar/lib/mol-plugin-ui/react18';
import { DefaultPluginUISpec } from 'molstar/lib/mol-plugin-ui/spec';
import { MolstarController } from './controller';

// Change .css to .scss
import 'molstar/lib/mol-plugin-ui/skin/light.scss';

export class MolstarApp {
    plugin: any;
    controller: MolstarController | null = null;

    async init(targetId: string) {
        const target = document.getElementById(targetId);
        if (!target) throw new Error(`Target element #${targetId} not found`);

        this.plugin = await createPluginUI({
            target: target,
            spec: {
                ...DefaultPluginUISpec(),
                layoutIsExpanded: false,
                layoutShowControls: false,
                layoutShowRemoteState: false,
                layoutShowSequence: false,
                layoutShowLog: false,
            },
            render: renderReact18
        });
        
        this.controller = new MolstarController(this.plugin);
        return this.controller;
    }
}

// Make it available globally for NiceGUI and Quarto
(window as any).MolstarApp = new MolstarApp();