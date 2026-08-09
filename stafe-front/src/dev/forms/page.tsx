"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { BusinessForm, businessSchema } from "@/schemas/business.schema";
import { useMutation } from "@tanstack/react-query";
import { createBusiness } from "@/services/business.service";
import { Button } from "@base-ui/react/button";

export default function FormPage() {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<BusinessForm>({
    resolver: zodResolver(businessSchema),
  });

  function onSubmit(data: BusinessForm) {
    mutation.mutate(data);
  }

  const mutation = useMutation({
    mutationFn: createBusiness,
  });
  
  return (
    <div className="max-w-md mx-auto mt-10">

      <h1 className="text-2xl font-bold mb-6">
        Registrar Negocio
      </h1>

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4"
      >

        <div>

          <input
            {...register("name")}
            placeholder="Nombre"
            className="border p-2 rounded w-full"
          />

          <p className="text-red-500 text-sm">
            {errors.name?.message}
          </p>

        </div>

        <div>

          <input
            {...register("email")}
            placeholder="Correo"
            className="border p-2 rounded w-full"
          />

          <p className="text-red-500 text-sm">
            {errors.email?.message}
          </p>

        </div>

        <div>

          <input
            {...register("phone")}
            placeholder="Teléfono"
            className="border p-2 rounded w-full"
          />

          <p className="text-red-500 text-sm">
            {errors.phone?.message}
          </p>

        </div>

        <Button type="submit">
        Guardar
        </Button>

      </form>

    </div>
  );
}