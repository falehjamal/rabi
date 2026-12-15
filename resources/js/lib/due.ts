const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

function dayNumber(iso: string): number {
    const [year, month, day] = iso.split('-').map((part) => Number(part));
    return Math.round(Date.UTC(year, month - 1, day) / 86400000);
}

export function dateLabel(iso: string): string {
    const [year, month, day] = iso.split('-').map((part) => Number(part));
    return `${day} ${months[month - 1]} ${year}`;
}

export function daysFromToday(due: string, today: string): number {
    return dayNumber(due) - dayNumber(today);
}

export function dueHint(due: string, today: string): string {
    const days = daysFromToday(due, today);
    if (days === 0) return 'Hari ini';
    if (days === 1) return 'Besok';
    if (days === -1) return 'Kemarin';
    if (days < 0) return `Lewat ${-days} hari`;
    return `${days} hari lagi`;
}
