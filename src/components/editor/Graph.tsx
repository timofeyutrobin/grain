import { PropsWithClassName } from '@/lib/common';
import {
    GraphRenderer,
    GraphRenderParameters,
} from '@/lib/rendering/graphRenderer/GraphRenderer';
import { useTranslation } from '@/lib/i18n';
import classNames from 'classnames';
import { useEffect, useState } from 'react';

interface GraphProps {
    width: number;
    height: number;
    renderParameters: GraphRenderParameters | null;
}

export const Graph: React.FC<PropsWithClassName<GraphProps>> = ({
    className,
    width,
    height,
    renderParameters,
}) => {
    const { t } = useTranslation();
    const [renderer, setRenderer] = useState<GraphRenderer | null>(null);

    useEffect(() => {
        if (!renderer || !renderParameters) {
            return;
        }
        renderer.render(renderParameters);
    }, [renderer, renderParameters]);

    return (
        <div className={classNames('relative', className)}>
            <i className="block absolute top-2 left-2 text-xs not-italic text-zinc-400 cursor-default">
                {t('graph.density')}
            </i>
            <i className="block absolute bottom-2 right-2 text-xs not-italic text-zinc-400 cursor-default">
                {t('graph.exposure')}
            </i>
            <div className="absolute top-0 left-0 w-[10px] h-[10px] border-t-2 border-l-2 border-stone-200 rotate-45 translate-x-[-6px]" />
            <div className="absolute bottom-0 right-0 w-[10px] h-[10px] border-b-2 border-r-2 border-stone-200 -rotate-45 translate-y-[6px]" />
            <canvas
                width={width}
                height={height}
                ref={(canvas) => {
                    if (!canvas) {
                        return;
                    }
                    setRenderer(new GraphRenderer(canvas));
                }}
            />
        </div>
    );
};
