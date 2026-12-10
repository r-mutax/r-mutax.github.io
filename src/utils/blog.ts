import { type CollectionEntry, getCollection } from 'astro:content';

export type BlogEntry = CollectionEntry<'blog'>;

export interface TagCount {
	tag: string;
	count: number;
}

export interface MonthlyArchive {
	year: string;
	month: string;
	label: string;
	count: number;
}

const jstYearMonthFormatter = new Intl.DateTimeFormat('en-US', {
	timeZone: 'Asia/Tokyo',
	year: 'numeric',
	month: '2-digit',
});

export function getPostYearMonth(date: Date): { year: string; month: string } {
	const parts = jstYearMonthFormatter.formatToParts(date);
	const year = parts.find((part) => part.type === 'year')?.value ?? String(date.getUTCFullYear());
	const month =
		parts.find((part) => part.type === 'month')?.value ??
		String(date.getUTCMonth() + 1).padStart(2, '0');
	return { year, month };
}

export async function getSortedPosts(): Promise<BlogEntry[]> {
	const posts = await getCollection('blog');
	return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export function getTagCounts(posts: BlogEntry[]): TagCount[] {
	const counts = new Map<string, number>();
	for (const post of posts) {
		for (const tag of post.data.tags ?? []) {
			const trimmed = tag.trim();
			if (!trimmed) continue;
			counts.set(trimmed, (counts.get(trimmed) ?? 0) + 1);
		}
	}
	return [...counts.entries()]
		.map(([tag, count]) => ({ tag, count }))
		.sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, 'ja'));
}

export function getMonthlyArchives(posts: BlogEntry[]): MonthlyArchive[] {
	const counts = new Map<string, MonthlyArchive>();
	for (const post of posts) {
		const { year, month } = getPostYearMonth(post.data.pubDate);
		const key = `${year}-${month}`;
		const existing = counts.get(key);
		if (existing) {
			existing.count += 1;
		} else {
			counts.set(key, {
				year,
				month,
				label: `${year}年${Number(month)}月`,
				count: 1,
			});
		}
	}
	return [...counts.entries()]
		.sort(([a], [b]) => b.localeCompare(a))
		.map(([, archive]) => archive);
}
