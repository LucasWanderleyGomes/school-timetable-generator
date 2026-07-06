from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from .serializers import RegistroSerializer, UsuarioSerializer


class CadastroThrottle(AnonRateThrottle):
    scope = "cadastro"


class LoginThrottle(AnonRateThrottle):
    scope = "login"


class RegistroView(generics.CreateAPIView):
    """Cria uma conta nova. Aberto a qualquer um, mas com limite de tentativas por IP."""

    permission_classes = [AllowAny]
    throttle_classes = [CadastroThrottle]
    serializer_class = RegistroSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        usuario = serializer.save()
        return Response(UsuarioSerializer(usuario).data, status=status.HTTP_201_CREATED)


class LoginView(TokenObtainPairView):
    """Login via JWT. Limite de tentativas por IP para dificultar força bruta."""

    permission_classes = [AllowAny]
    throttle_classes = [LoginThrottle]


class RefreshView(TokenRefreshView):
    permission_classes = [AllowAny]


class EuView(APIView):
    """Retorna os dados do usuário autenticado — útil pro front-end saber quem está logado."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UsuarioSerializer(request.user).data)
