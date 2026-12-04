import { Button, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@kynthos/ui';
import { BRANDS, setBrand, useAppearance, type BrandId } from '@/lib/theme';
import { cn } from '@/lib/cn';

/**
 * 品牌选择的两种形态，都在这里落地一份：页头与移动抽屉共用下拉，
 * 首页与 Themes 页共用按钮组。站点其它地方不再各自拼一遍 BRANDS。
 */

/** 下拉形态：页头桌面版与移动抽屉各挂一次。 */
export function BrandPicker({
  id,
  size = 'sm',
  className,
}: {
  id: string;
  size?: 'sm' | 'md';
  className?: string;
}) {
  const { brand } = useAppearance();
  return (
    <Select value={brand} onValueChange={(value) => setBrand(value as BrandId)}>
      <SelectTrigger id={id} size={size} aria-label="Brand theme" className={className}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {BRANDS.map((item) => (
          <SelectItem key={item.id} value={item.id}>
            {item.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

/**
 * 按钮组形态：色点始终占位，切换品牌时按钮宽度不跳；
 * 选中态由 aria-pressed 与 secondary 变体表达，不靠颜色单独承担语义。
 */
export function BrandButtonGroup({
  className,
  label = 'Brand theme',
}: {
  className?: string;
  label?: string;
}) {
  const { brand } = useAppearance();
  return (
    <div role="group" aria-label={label} className={cn('k:flex k:flex-wrap k:gap-2', className)}>
      {BRANDS.map((item) => {
        const active = brand === item.id;
        return (
          <Button
            key={item.id}
            type="button"
            size="md"
            variant={active ? 'secondary' : 'outline'}
            aria-pressed={active}
            onClick={() => setBrand(item.id)}
            // 32px 的品牌按钮在手机上偏小；抬到 44px，宽度随内容。
            className="k:min-h-11 k:gap-2"
          >
            <span
              data-kynthos-brand={item.id}
              className="k:size-3.5 k:shrink-0 k:rounded-full k:bg-accent"
              aria-hidden="true"
            />
            {item.label}
          </Button>
        );
      })}
    </div>
  );
}
