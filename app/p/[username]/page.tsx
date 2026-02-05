interface Social {
  platform: string;
  url: string;
}

interface PublicProfileResponse {
  profile: {
    full_name: string;
    bio: string;
    avatar: string | null;
  };
  socials: Social[];
}

async function getProfile(username: string): Promise<PublicProfileResponse | null> {
  const res = await fetch(
    `http://localhost:4000/api/profile/public/${username}`,
    { cache: "no-store" }
  );

  if (!res.ok) return null;
  return res.json();
}

const icons: Record<string, string> = {
  whatsapp: "/icons/whatsapp.svg",
  instagram: "/icons/instagram.svg",
  facebook: "/icons/facebook.svg",
  linkedin: "/icons/linkedin.svg",
  tiktok: "/icons/tiktok.svg",
  gmail: "/icons/gmail.svg",
  website: "/icons/website.svg",
};

export default async function PublicProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  const data = await getProfile(username);

  if (!data) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-white">
        Perfil no encontrado
      </div>
    );
  }

  const { profile, socials } = data;

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4 sm:px-6 lg:px-10 py-10">
      <div className="w-full max-w-6xl bg-black border border-[#2a2a2a] rounded-2xl p-6 sm:p-10 md:p-12 lg:p-16 flex flex-col md:flex-row gap-10 md:gap-16 shadow-2xl">

        {/* IZQUIERDA */}
        <div className="flex flex-col items-center md:items-start justify-between md:w-1/2 text-center md:text-left">
          <div>
            <h1 className="text-2xl sm:text-3xl md:text-4xl tracking-[0.2em] md:tracking-[0.3em] text-gray-300 uppercase">
              {profile.full_name}
            </h1>

            {profile.bio && (
              <p className="mt-4 text-gray-400 max-w-sm mx-auto md:mx-0">
                {profile.bio}
              </p>
            )}
          </div>

          {profile.avatar && (
            <img
              src={`http://localhost:4000${profile.avatar}`}
              alt="Avatar"
              className="w-40 h-40 sm:w-48 sm:h-48 md:w-64 md:h-64 lg:w-72 lg:h-72 object-contain bg-black rounded-xl border-4 border-[#c9a15f] mt-8 md:mt-0"
            />
          )}
        </div>

        {/* DERECHA */}
        <div className="flex flex-col justify-center items-center md:items-start gap-4 md:w-1/2">
          {socials.map((s, i) => (
            <a
              key={i}
              href={s.url}
              target="_blank"
              className="flex items-center gap-4 bg-[#c9a15f] text-black px-6 py-3 rounded-full font-medium w-full sm:w-72 md:w-80 justify-center md:justify-start hover:scale-105 transition"
            >
              {icons[s.platform] && (
                <img
                  src={icons[s.platform]}
                  alt={s.platform}
                  className="w-5 h-5 object-contain"
                />
              )}
              <span className="capitalize">{s.platform}</span>
            </a>
          ))}
        </div>

      </div>
    </div>
  );
}
