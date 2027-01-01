import React, { useMemo } from "react";
import Image from "next/image";
import { urlForImage } from "@/sanity/lib/image";
import { resolveR2AssetUrl } from "@/lib/asset-url";
import { PortableText } from "@portabletext/react";

const ImgDescPortableText = React.memo(({ value }) => {
  const components = useMemo(
    () => ({
      block: {
        normal: ({ children }) => {
          const hasContent = children.some((child) =>
            typeof child === "string" ? child.trim() : true
          );
          if (!hasContent) return null;
          return (
            <p className="text-[11px] sm:text-xs md:text-sm font-medium leading-relaxed text-gray-700 dark:text-gray-300 transition-colors duration-300 hover:text-gray-900 dark:hover:text-gray-100 m-0">
              {children}
            </p>
          );
        },
      },
      marks: {
        link: ({ children, value }) => {
          const isExternal = value.href && !value.href.startsWith("/");
          return (
            <a
              className="text-blue-600 dark:text-blue-400 font-medium transition-all duration-300 ease-in-out hover:text-blue-700 dark:hover:text-blue-300 bg-gradient-to-r from-current to-current bg-[length:100%_1.5px] bg-no-repeat bg-[position:0_100%] hover:bg-[length:0_1.5px] break-words"
              href={value.href}
              rel={isExternal ? "noreferrer noopener" : undefined}
              target={isExternal ? "_blank" : undefined}
            >
              {children}
            </a>
          );
        },
      },
    }),
    []
  );

  if (typeof value === "string") {
    return (
      <p className="text-[11px] sm:text-xs md:text-sm font-medium leading-relaxed text-gray-700 dark:text-gray-300 transition-colors duration-300 hover:text-gray-900 dark:hover:text-gray-100 m-0">
        {value.trim()}
      </p>
    );
  }
  if (!Array.isArray(value)) return null;
  return <PortableText value={value} components={components} />;
});

ImgDescPortableText.displayName = "ImgDescPortableText";

const LoadingSkeleton = React.memo(() => (
  <div className="w-full animate-pulse">
    <div className="mb-6 sm:mb-8">
      <div className="h-8 sm:h-10 md:h-12 lg:h-14 xl:h-16 bg-gray-200 dark:bg-gray-700 rounded-lg mb-4 w-3/4"></div>
      <div className="w-16 h-1 bg-gray-200 dark:bg-gray-700 rounded-full sm:w-24"></div>
    </div>
    <div className="aspect-[16/9] bg-gray-200 dark:bg-gray-700 rounded-2xl"></div>
  </div>
));

LoadingSkeleton.displayName = "LoadingSkeleton";

const ArticleHeader = ({ data }) => {
  const imageUrls = useMemo(() => {
    if (!data?.mainImage) return null;
    if (data.mainImage.localUrl) {
      return {
        main: resolveR2AssetUrl(data.mainImage.localUrl),
        blur: null,
      };
    }
    if (data.mainImage.asset) {
      try {
        return {
          main: urlForImage(data.mainImage)
            .quality(95)
            .format("webp")
            .auto("format")
            .url(),
          blur: urlForImage(data.mainImage)
            .width(20)
            .height(11)
            .blur(10)
            .quality(20)
            .format("webp")
            .url(),
        };
      } catch {
        return null;
      }
    }
    return null;
  }, [data?.mainImage]);

  const mainImageCaption =
    data?.mainImage?.imageDescription || data?.mainImage?.caption || null;

  const hasImageDescription = useMemo(() => {
    if (!mainImageCaption) return false;
    if (typeof mainImageCaption === "string") {
      return mainImageCaption.trim().length > 0;
    }
    if (!Array.isArray(mainImageCaption)) return false;
    return mainImageCaption.some((block) =>
      block?.children?.some((child) => child?.text && child.text.trim().length > 0)
    );
  }, [mainImageCaption]);

  if (!data || !data.title || !imageUrls?.main) {
    return <LoadingSkeleton />;
  }

  return (
    <article className="w-full">
      <header className="mb-6 text-left sm:mb-8 lg:mb-10">
        <h1 className="mb-4 text-xl font-bold leading-[1.1] tracking-tight text-blue-600 dark:text-blue-400 sm:text-2xl md:text-3xl lg:text-4xl xl:text-5xl transition-colors duration-300 hover:text-blue-700 dark:hover:text-blue-300">
          {data.title}
        </h1>
        <div className="w-16 h-1 bg-gradient-to-r from-blue-500 to-blue-600 rounded-full sm:w-24 transition-all duration-300 hover:w-20 sm:hover:w-28"></div>
      </header>

      <section className="my-6 w-full sm:my-8 lg:my-10" aria-label="Article featured image">
        <div className="group relative isolate">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-gray-50 to-gray-100 shadow-xl transition-all duration-500 ease-out hover:shadow-2xl dark:from-gray-800 dark:to-gray-900">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-500/20 via-purple-500/10 to-pink-500/20 p-[1px] opacity-60 transition-opacity duration-300 group-hover:opacity-100">
              <div className="h-full w-full rounded-2xl bg-white dark:bg-gray-900" />
            </div>

            <div className="relative p-1 sm:p-2 lg:p-3">
              <figure className="relative">
                <div className="relative overflow-hidden rounded-xl shadow-lg">
                  <Image
                    className="aspect-[16/9] h-auto w-full object-cover transition-transform duration-700 ease-out will-change-transform"
                    src={imageUrls.main}
                    alt={data.mainImage.alt || `Featured image for ${data.title}`}
                    width={1200}
                    height={675}
                    priority
                    fetchPriority="high"
                    quality={80}
                    {...(imageUrls.blur
                      ? { placeholder: "blur", blurDataURL: imageUrls.blur }
                      : {})}
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 768px, 840px"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/10 via-transparent to-transparent opacity-0 transition-opacity duration-500 group-hover:opacity-100" />
                </div>

                {hasImageDescription && (
                  <figcaption className="mt-3 rounded-xl border border-gray-200/60 bg-gradient-to-r from-gray-50/80 to-gray-100/80 backdrop-blur-sm px-3 py-2.5 sm:mt-4 sm:px-4 sm:py-3 md:px-5 md:py-4 dark:border-gray-700/60 dark:from-gray-800/80 dark:to-gray-900/80 transition-all duration-300 hover:shadow-md group-hover:border-gray-300/60 dark:group-hover:border-gray-600/60">
                    <div className="flex items-start gap-2 sm:gap-3">
                      <div className="flex-shrink-0 p-1 rounded-full bg-blue-100 dark:bg-blue-900/30 transition-colors duration-300">
                        <svg className="h-3 w-3 text-blue-600 dark:text-blue-400 sm:h-3.5 sm:w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                      </div>
                      <div className="min-w-0 flex-1">
                        <ImgDescPortableText value={mainImageCaption} />
                      </div>
                    </div>
                  </figcaption>
                )}
              </figure>
            </div>
          </div>

          <div className="absolute -inset-2 -z-10 rounded-2xl bg-gradient-to-r from-blue-500/15 via-purple-500/15 to-pink-500/15 blur-2xl opacity-0 transition-all duration-700 group-hover:opacity-100 group-hover:scale-105" />
        </div>
      </section>
    </article>
  );
};

export default React.memo(ArticleHeader);
