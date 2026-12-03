import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { tomorrow } from 'react-syntax-highlighter/dist/cjs/styles/prism';

export const CodeBlock: React.FC<{ children: string; className?: string }> = ({ children, className }) => {
	const match = /language-(\w+)/.exec(className || '');
	const lang = match ? match[1] : '';
	const code = String(children).replace(/\n$/, '');
	const [isMounted, setIsMounted] = useState(false);

	useEffect(() => {
		setIsMounted(true);
	}, []);

	// Keep the server render and the first client render identical. The syntax
	// highlighter can produce different <pre> markup across environments.
	if (!isMounted) {
		return (
			<pre>
				<code className={className}>{code}</code>
			</pre>
		);
	}

	return (
		<>
			<SyntaxHighlighter language={lang} style={tomorrow}>
				{code}
			</SyntaxHighlighter>
		</>
	);
};

export const YouTube: React.FC<{ id: string; title?: string }> = ({ id, title }) => (
	<>
		<div style={{ position: 'relative', paddingTop: '56.25%', margin: '1rem 0' }}>
			<iframe
				src={`https://www.youtube.com/embed/${id}`}
				title={title || 'YouTube video'}
				style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
				frameBorder="0"
				allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
				allowFullScreen
				loading="lazy"
			/>
		</div>
	</>
);

export const MDXImage: React.FC<any> = (props) => {
	const { src, alt, width, height } = props;
	if (typeof src !== 'string' || !src) return null;
	// normalize public paths: allow authors to write /public/... or /...
	let out = src || '';
	if (out.startsWith('/public/')) out = out.replace(/^\/public\//, '/');
	return (
		<>
			<Image
				src={out}
				alt={alt || ''}
				width={Number(width) || 1200}
				height={Number(height) || 675}
				sizes="(max-width: 860px) 100vw, 840px"
				style={{ maxWidth: '100%', width: '100%', height: 'auto', display: 'block', margin: '1rem 0' }}
				decoding="async"
				loading="lazy"
				unoptimized={process.env.NODE_ENV === 'development' && out.startsWith('https://')}
			/>
		</>
	);
};

const MDXComponents = {
	// MDX renders fenced blocks as <pre><code>...</code></pre>. Pull the
	// code element's props into CodeBlock so inline backticks stay inline.
	pre: ({ children }: { children: React.ReactNode }) => {
		const child = React.Children.only(children);
		return React.isValidElement(child) ? <CodeBlock {...(child.props as any)} /> : <pre>{children}</pre>;
	},
	code: (props: any) => <code {...props} />,
	img: (props: any) => <MDXImage {...props} />,
	YouTube,
};

export default MDXComponents;
