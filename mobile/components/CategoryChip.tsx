import { TouchableOpacity, Text } from 'react-native';
import { Category } from '../lib/types';

interface CategoryChipProps {
  category: Category;
  isSelected?: boolean;
  onPress?: () => void;
}

export function CategoryChip({ category, isSelected = false, onPress }: CategoryChipProps) {
  return (
    <TouchableOpacity
      onPress={onPress}
      className={`px-4 py-2 rounded-full mr-2 ${
        isSelected ? 'bg-primary-600' : 'bg-gray-100'
      }`}
    >
      <Text
        className={`text-sm font-medium ${
          isSelected ? 'text-white' : 'text-gray-700'
        }`}
      >
        {category.name}
      </Text>
    </TouchableOpacity>
  );
}
