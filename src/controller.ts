import { PluginUIContext } from 'molstar/lib/mol-plugin-ui/context';
import { StateSelection } from 'molstar/lib/mol-state';
import { Asset } from 'molstar/lib/mol-util/assets';
import { Volume } from 'molstar/lib/mol-model/volume';

export class MolstarController {
    private models = new Map<string, string>(); // ID -> Ref
    private maps = new Map<string, string>();   // ID -> Ref

    constructor(private plugin: PluginUIContext) {}

    async loadModel(id: string, url: string, format: 'pdb' | 'mmcif' = 'mmcif') {
        const data = await this.plugin.builders.data.download({ url: Asset.Url(url), label: id });
        const trajectory = await this.plugin.builders.structure.parseTrajectory(data, format);
        const model = await this.plugin.builders.structure.createModel(trajectory);
        const structure = await this.plugin.builders.structure.createStructure(model);
        
        await this.plugin.builders.structure.representation.addRepresentation(structure, {
            type: 'cartoon',
            color: 'chain-id'
        });

        this.models.set(id, structure.ref);
        return structure.ref;
    }

    async loadMap(id: string, url: string) {
        const data = await this.plugin.builders.data.download({ url: Asset.Url(url), isBinary: true, label: id });
        const parsed = await this.plugin.dataFormats.get('ccp4')!.parse(this.plugin, data);
        
        // Find the volume data within the parsed state tree
        const firstVolume = StateSelection.findTagInSubtree(parsed.tree, parsed.ref, 'volume0');
        
        await this.plugin.builders.structure.representation.addVolumeRepresentation(parsed, {
            type: 'isosurface',
            typeParams: { alpha: 0.3 },
            color: 'uniform',
            colorParams: { value: 0x00fbff }
        });

        this.maps.set(id, parsed.ref);
    }

    // Centering/Alignment logic
    centerAll() {
        const structures = this.plugin.managers.structure.hierarchy.current.structures;
        const loci = structures.map(s => s.cell.obj?.data.representativeLoci);
        if (loci.length > 0) {
            this.plugin.managers.camera.focusLoci(loci);
        }
    }

    clear() {
        this.plugin.clear();
        this.models.clear();
        this.maps.clear();
    }
}