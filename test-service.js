// Test the DisplayItemService locally
import { DisplayItemService } from './src/services/DisplayItemService.js';

console.log('Testing DisplayItemService...');

DisplayItemService.getDisplayItems()
  .then(items => {
    console.log('Successfully loaded items:', items);
    console.log('Number of items:', items.length);
    if (items.length > 0) {
      console.log('First item:', JSON.stringify(items[0], null, 2));
    }
  })
  .catch(error => {
    console.error('Error loading items:', error);
  });
