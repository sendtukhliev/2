import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { LiquidGlass, LiquidButton } from "@/components/ui/liquid-glass";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { insertProductSchema } from "@shared/schema";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useTelegramContext } from "@/components/telegram/telegram-provider";
import type { Category, InsertProduct } from "@shared/schema";
import { z } from "zod";

const productFormSchema = insertProductSchema.extend({
  priceUsd: z.number().min(1, "Цена обязательна"),
  quantity: z.number().min(0, "Количество не может быть отрицательным"),
}).omit({ id: true, createdAt: true, updatedAt: true });

interface ProductFormProps {
  isOpen: boolean;
  onClose: () => void;
  categories: Category[];
}

export function ProductForm({ isOpen, onClose, categories }: ProductFormProps) {
  const { hapticFeedback } = useTelegramContext();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<z.infer<typeof productFormSchema>>({
    resolver: zodResolver(productFormSchema),
    defaultValues: {
      name: "",
      description: null,
      code: "",
      priceUsd: 0,
      quantity: 0,
      categoryId: "",
      brand: null,
      size: null,
      diameter: null,
      isActive: true,
    },
  });

  const createProductMutation = useMutation({
    mutationFn: (productData: InsertProduct) => apiRequest("POST", "/api/products", productData),
    onSuccess: () => {
      toast({
        title: "Товар добавлен",
        description: "Товар успешно добавлен в каталог",
      });
      hapticFeedback('success');
      onClose();
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось добавить товар",
        variant: "destructive",
      });
      hapticFeedback('error');
    },
  });

  const onSubmit = (data: z.infer<typeof productFormSchema>) => {
    const productData: InsertProduct = {
      ...data,
      priceUsd: data.priceUsd.toString(),
      priceUzs: (data.priceUsd * 12000).toString(), // Approximate USD to UZS conversion
    };
    createProductMutation.mutate(productData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
        <LiquidGlass className="rounded-2xl">
          <div className="p-6">
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-tg-text">Добавить товар</h2>
              <button
                onClick={onClose}
                className="w-8 h-8 glass-effect rounded-full flex items-center justify-center hover:bg-white/20 transition-colors"
                data-testid="close-product-form"
              >
                ✕
              </button>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                {/* Product Name */}
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Название товара</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Введите название товара"
                          className="glass-effect border-0 focus:ring-2 focus:ring-primary/50"
                          data-testid="input-product-name"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Product Code and Price */}
                <div className="flex space-x-3">
                  <FormField
                    control={form.control}
                    name="code"
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormLabel>Код товара</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="ABC123"
                            className="glass-effect border-0 focus:ring-2 focus:ring-primary/50"
                            data-testid="input-product-code"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="priceUsd"
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormLabel>Цена (USD)</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="0.00"
                            className="glass-effect border-0 focus:ring-2 focus:ring-primary/50"
                            data-testid="input-product-price"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Category and Quantity */}
                <div className="flex space-x-3">
                  <FormField
                    control={form.control}
                    name="categoryId"
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormLabel>Категория</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger className="glass-effect border-0 focus:ring-2 focus:ring-primary/50" data-testid="select-category">
                              <SelectValue placeholder="Выберите категорию" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {categories.map((category) => (
                              <SelectItem key={category.id} value={category.id}>
                                {category.icon} {category.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="quantity"
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormLabel>Количество</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            placeholder="0"
                            className="glass-effect border-0 focus:ring-2 focus:ring-primary/50"
                            data-testid="input-product-quantity"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Brand, Size, Diameter */}
                <div className="grid grid-cols-3 gap-3">
                  <FormField
                    control={form.control}
                    name="brand"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Бренд</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="HOWO"
                            className="glass-effect border-0 focus:ring-2 focus:ring-primary/50"
                            data-testid="input-product-brand"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="size"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Размер</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="M12"
                            className="glass-effect border-0 focus:ring-2 focus:ring-primary/50"
                            data-testid="input-product-size"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="diameter"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Диаметр</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="25mm"
                            className="glass-effect border-0 focus:ring-2 focus:ring-primary/50"
                            data-testid="input-product-diameter"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Description */}
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Описание</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Подробное описание товара..."
                          className="glass-effect border-0 focus:ring-2 focus:ring-primary/50"
                          rows={3}
                          data-testid="textarea-product-description"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Submit Buttons */}
                <div className="flex space-x-3 pt-4">
                  <LiquidButton
                    variant="secondary"
                    onClick={onClose}
                    className="flex-1"
                    type="button"
                    data-testid="button-cancel-product"
                  >
                    Отмена
                  </LiquidButton>
                  <LiquidButton
                    type="submit"
                    disabled={createProductMutation.isPending}
                    className="flex-1"
                    data-testid="button-save-product"
                  >
                    {createProductMutation.isPending ? "Сохранение..." : "Сохранить"}
                  </LiquidButton>
                </div>
              </form>
            </Form>
          </div>
        </LiquidGlass>
      </div>
    </div>
  );
}
