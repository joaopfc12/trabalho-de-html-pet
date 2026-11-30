import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { buscarPets, cadastrarPet, marcarAdotado, removerPet } from '../services/api';
import { filtrarPorBusca } from '../utils/filtros';


export function usePets({ especie = '', porte = '', situacao = '', busca = '' } = {}) {
  const consulta = useQuery({
    queryKey: ['pets', especie, porte, situacao],
    queryFn: () => buscarPets({ especie, porte, situacao }),
  });

  const pets = consulta.data ? filtrarPorBusca(consulta.data, busca) : undefined;

  return { ...consulta, pets };
}


export function useCadastrarPet() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: cadastrarPet,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pets'] }),
  });
}


export function useMarcarAdotado() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ objectId, adotado }) => marcarAdotado(objectId, adotado),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pets'] }),
  });
}


export function useRemoverPet() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: removerPet,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['pets'] }),
  });
}
