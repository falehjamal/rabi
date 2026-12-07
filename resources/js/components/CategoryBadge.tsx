import { categoryNames } from '../types/invitation';
import type { Category } from '../types/invitation';

export default function CategoryBadge({ category }: { category: Category }) {
    const color = category === 'faleh' ? 'bg-accent-soft text-accent' : 'bg-orange-soft text-orange-ink';

    return (
        <span className={`inline-flex shrink-0 items-center rounded-full px-3 py-1 text-xs font-semibold ${color}`}>
            {categoryNames[category]}
        </span>
    );
}
