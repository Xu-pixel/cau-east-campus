// Raw text is used by the asset-free cloud build and the development server.
// Vite replaces this module with a small packed local asset in the offline build.
import data from '../assets/walk-grid.json' with {type:'json'};
export async function groundAtlas(){return data}
