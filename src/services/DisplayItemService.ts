import type { DisplayItem, DisplayItemMeta } from '../types/DisplayItem';

const CMS_REPO_URL = 'https://raw.githubusercontent.com/LaxyVibe/LaxyGuideCMS/main';

// Simple and reliable frontmatter parser
function parseFrontMatter(content: string): { data: any; content: string } {
  const frontMatterRegex = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/;
  const match = content.match(frontMatterRegex);
  
  if (!match) {
    return { data: {}, content };
  }
  
  const [, frontMatter, bodyContent] = match;
  
  // Simple YAML-like parser for our specific format
  const data: any = {};
  const lines = frontMatter.split(/\r?\n/);
  
  let currentKey = '';
  let currentValue: any = null;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const trimmed = line.trim();
    
    if (!trimmed || trimmed.startsWith('#')) continue;
    
    const currentIndent = line.length - line.trimLeft().length;
    
    if (currentIndent === 0 && trimmed.includes(':')) {
      // Save previous value
      if (currentKey && currentValue !== null) {
        data[currentKey] = currentValue;
      }
      
      // New top-level key
      const [key, ...rest] = trimmed.split(':');
      currentKey = key.trim();
      const value = rest.join(':').trim();
      
      if (value) {
        // Direct value
        data[currentKey] = parseSimpleValue(value);
        currentKey = '';
        currentValue = null;
      } else {
        // Will have nested content - initialize as empty object for nested properties
        currentValue = {};
      }
    } else if (currentIndent > 0 && currentKey) {
      // Nested content
      if (trimmed.startsWith('- ')) {
        // Array item
        if (!Array.isArray(currentValue)) {
          currentValue = [];
        }
        currentValue.push(trimmed.substring(2).trim());
      } else if (trimmed.includes(':')) {
        // Object property
        if (typeof currentValue !== 'object' || Array.isArray(currentValue)) {
          currentValue = {};
        }
        const [key, ...rest] = trimmed.split(':');
        const objKey = key.trim();
        const objValue = rest.join(':').trim();
        currentValue[objKey] = parseSimpleValue(objValue);
      }
    }
  }
  
  // Save last value
  if (currentKey && currentValue !== null) {
    data[currentKey] = currentValue;
  }
  
  return { data, content: bodyContent.trim() };
}

function parseSimpleValue(value: string): any {
  if (!value) return '';
  if (value === 'true') return true;
  if (value === 'false') return false;
  if (!isNaN(Number(value)) && value.trim() !== '') return Number(value);
  return value;
}

export class DisplayItemService {
  private static async fetchFile(path: string): Promise<string> {
    try {
      const response = await fetch(`${CMS_REPO_URL}/${path}`);
      if (!response.ok) {
        throw new Error(`Failed to fetch ${path}: ${response.statusText}`);
      }
      return await response.text();
    } catch (error) {
      console.error('Error fetching file:', error);
      throw error;
    }
  }

  private static async fetchDisplayItemFiles(): Promise<string[]> {
    try {
      // Use GitHub API to get directory contents
      const response = await fetch('https://api.github.com/repos/LaxyVibe/LaxyGuideCMS/contents/content/displayItems');
      
      if (!response.ok) {
        console.warn('Could not fetch from GitHub API, falling back to known files');
        return ['sample-item.md']; // Fallback to known files
      }
      
      const files = await response.json();
      
      if (Array.isArray(files)) {
        const mdFiles = files
          .filter((file: any) => file.name.endsWith('.md') && file.type === 'file')
          .map((file: any) => file.name);
        return mdFiles;
      }
      
      return ['sample-item.md']; // Fallback
    } catch (error) {
      console.warn('Error fetching file list from GitHub API:', error);
      return ['sample-item.md']; // Fallback to known files
    }
  }

  public static async getDisplayItems(): Promise<DisplayItem[]> {
    try {
      const fileNames = await this.fetchDisplayItemFiles();
      const items: DisplayItem[] = [];

      for (const fileName of fileNames) {
        try {
          const content = await this.fetchFile(`content/displayItems/${fileName}`);
          const parsed = parseFrontMatter(content);
          
          // Validate and provide defaults for required fields
          const itemData = {
            title: parsed.data.title || 'Untitled Item',
            shortTitle: parsed.data.shortTitle || parsed.data.title || 'Untitled',
            slug: parsed.data.slug || fileName.replace('.md', ''),
            category: parsed.data.category || 'uncategorized',
            year: parsed.data.year || new Date().getFullYear(),
            location: parsed.data.location || 'Unknown Location',
            coordinates: (parsed.data.coordinates && 
                         typeof parsed.data.coordinates === 'object' && 
                         parsed.data.coordinates.lat !== undefined && 
                         parsed.data.coordinates.lng !== undefined) 
                         ? parsed.data.coordinates 
                         : undefined,
            tags: Array.isArray(parsed.data.tags) ? parsed.data.tags : [],
            images: Array.isArray(parsed.data.images) ? parsed.data.images : [],
            audio: parsed.data.audio || undefined,
            ...parsed.data // Override with any additional fields
          };
          
          const item: DisplayItem = {
            ...itemData as DisplayItemMeta,
            content: parsed.content,
            fileName: fileName.replace('.md', '')
          };
          
          items.push(item);
        } catch (error) {
          console.error(`Error processing file ${fileName}:`, error);
        }
      }

      // If no items were loaded, provide sample data for testing
      if (items.length === 0) {
        items.push({
          title: 'Sample Artifact',
          shortTitle: 'Sample',
          slug: 'sample-artifact',
          category: 'artifact',
          year: 1892,
          location: 'ROOM-12',
          coordinates: { lat: 40.7128, lng: -74.0060 },
          tags: ['bronze', 'historic'],
          images: ['media/sample.jpg'],
          audio: 'media/sample.mp3',
          content: 'This is a sample museum display item. Replace this text with the item\'s detailed description, historical context, and visitor notes.\n\nYou can include markdown formatting, such as **bold text**, lists, and more.',
          fileName: 'sample-artifact'
        });
      }

      return items;
    } catch (error) {
      console.error('Error loading display items:', error);
      
      // Return sample data as fallback
      return [{
        title: 'Sample Artifact (Fallback)',
        shortTitle: 'Sample',
        slug: 'sample-artifact',
        category: 'artifact',
        year: 1892,
        location: 'ROOM-12',
        coordinates: { lat: 40.7128, lng: -74.0060 },
        tags: ['bronze', 'historic'],
        images: ['media/sample.jpg'],
        audio: 'media/sample.mp3',
        content: 'This is a fallback sample item displayed when the API is not accessible.',
        fileName: 'sample-artifact'
      }];
    }
  }

  public static async getDisplayItem(slug: string): Promise<DisplayItem | null> {
    try {
      // For now, we'll fetch all items and find the one we need
      // This could be optimized by directly fetching the file if we know the naming convention
      const items = await this.getDisplayItems();
      return items.find(item => item.slug === slug) || null;
    } catch (error) {
      console.error('Error loading display item:', error);
      return null;
    }
  }

  public static getMediaUrl(mediaPath: string): string {
    return `${CMS_REPO_URL}/${mediaPath}`;
  }
}
